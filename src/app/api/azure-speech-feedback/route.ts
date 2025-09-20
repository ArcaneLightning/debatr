import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
const sdk = require('microsoft-cognitiveservices-speech-sdk');
const ffmpeg = require('fluent-ffmpeg');
const stream = require('stream');
const fs = require('fs');
const os = require('os');
const path = require('path');

console.log('Loaded azure-speech-feedback API route'); // Top-level log

const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const AZURE_SPEECH_KEY = process.env.AZURE_SPEECH_KEY!;
const AZURE_SPEECH_REGION = process.env.AZURE_SPEECH_REGION!;
const bucket = 'user-audio';

// Helper to convert MP3 buffer to WAV buffer using ffmpeg and temp files
async function mp3ToWavBuffer(mp3Buffer: Buffer): Promise<Buffer> {
  const tmpDir = os.tmpdir();
  const mp3Path = path.join(tmpDir, `input-${Date.now()}.mp3`);
  const wavPath = path.join(tmpDir, `output-${Date.now()}.wav`);
  // Write MP3 buffer to file
  fs.writeFileSync(mp3Path, mp3Buffer);

  return new Promise((resolve, reject) => {
    ffmpeg(mp3Path)
      .audioChannels(1)
      .audioFrequency(16000)
      .format('wav')
      .on('error', (err: any) => {
        try { fs.unlinkSync(mp3Path); } catch {}
        if (fs.existsSync(wavPath)) { try { fs.unlinkSync(wavPath); } catch {} }
        console.error('ffmpeg error:', err);
        reject(err);
      })
      .on('end', () => {
        try {
          const wavBuffer = fs.readFileSync(wavPath);
          fs.unlinkSync(mp3Path);
          fs.unlinkSync(wavPath);
          resolve(wavBuffer);
        } catch (readErr) {
          reject(readErr);
        }
      })
      .save(wavPath);
  });
}

export async function POST(req: NextRequest) {
  console.log('Azure handler invoked'); // Handler start log
  // Log environment variable presence (mask secrets)
  console.log({
    SUPABASE_SERVICE_ROLE_KEY: !!process.env.SUPABASE_SERVICE_ROLE_KEY,
    NEXT_PUBLIC_SUPABASE_URL: !!process.env.NEXT_PUBLIC_SUPABASE_URL,
    AZURE_SPEECH_KEY: !!process.env.AZURE_SPEECH_KEY,
    AZURE_SPEECH_REGION: !!process.env.AZURE_SPEECH_REGION,
  });

  try {
    const body = await req.json();
    console.log('Request body:', body);
    const { audioUrl, userId, referenceText } = body;
    if (!audioUrl || !userId) {
      return NextResponse.json({ error: 'audioUrl and userId are required' }, { status: 400 });
    }

    // Download audio file from Supabase Storage
    const supabase = createClient(supabaseUrl, supabaseServiceKey);
    const audioPath = audioUrl.replace(/^.*\/user-audio\//, '');
    let arrayBuffer: ArrayBuffer;
    try {
    const { data: audioData, error: audioError } = await supabase.storage.from(bucket).download(audioPath);
      if (audioError || !audioData) throw audioError || new Error('No data');
      arrayBuffer = await audioData.arrayBuffer();
    } catch (storageErr: any) {
      console.warn('Supabase storage download failed; falling back to direct fetch:', (storageErr && (storageErr as any).message) ? (storageErr as any).message : storageErr);
      // Fallback: try direct fetch of the public URL
      try {
        const resp = await fetch(audioUrl);
        if (!resp.ok) throw new Error(`Direct fetch failed with ${resp.status}`);
        arrayBuffer = await resp.arrayBuffer();
      } catch (directErr) {
        console.error('Direct fetch also failed:', directErr);
      return NextResponse.json({ error: 'Failed to download audio from storage' }, { status: 500 });
      }
    }
    const mp3Buffer = Buffer.from(arrayBuffer);

    // Convert to WAV (PCM) buffer (ffmpeg can detect input format regardless of extension)
    let wavBuffer: Buffer;
    try {
      wavBuffer = await mp3ToWavBuffer(mp3Buffer);
    } catch (ffmpegErr) {
      return NextResponse.json({ error: 'Failed to decode MP3 to WAV: ' + (ffmpegErr as Error).message }, { status: 500 });
    }

    // Set up Azure Speech SDK with WAV buffer
    const pushStream = sdk.AudioInputStream.createPushStream(sdk.AudioStreamFormat.getWaveFormatPCM(16000, 16, 1));
    pushStream.write(wavBuffer);
    pushStream.close();
    const audioConfig = sdk.AudioConfig.fromStreamInput(pushStream);
    const speechConfig = sdk.SpeechConfig.fromSubscription(AZURE_SPEECH_KEY, AZURE_SPEECH_REGION);
    speechConfig.speechRecognitionLanguage = 'en-US';
    // Ensure detailed output with word-level timestamps
    speechConfig.setProperty(sdk.PropertyId.SpeechServiceResponse_RequestWordLevelTimestamps, 'true');
    speechConfig.setProperty(sdk.PropertyId.SpeechServiceResponse_OutputFormatOption, 'detailed');

    // Pronunciation Assessment config
    const refText = referenceText || '';
    const pronunciationConfig = new sdk.PronunciationAssessmentConfig(
      refText,
      sdk.PronunciationAssessmentGradingSystem.HundredMark,
      sdk.PronunciationAssessmentGranularity.Phoneme,
      true // Enable prosody assessment
    );

    const recognizer = new sdk.SpeechRecognizer(speechConfig, audioConfig);
    pronunciationConfig.applyTo(recognizer);

    // Collect all result chunks to avoid "omission" across long audio
    const results: any[] = [];
    const recognizedTexts: string[] = [];

    const aggregate = (jsonStr: string) => {
      try {
        const obj = JSON.parse(jsonStr);
        results.push(obj);
        if (obj.DisplayText) recognizedTexts.push(obj.DisplayText);
      } catch (e) {
        // ignore bad chunks
      }
    };

    await new Promise<void>((resolve, reject) => {
      let done = false;
      const safeResolve = () => { if (!done) { done = true; resolve(); } };
      const safeReject = (err: any) => { if (!done) { done = true; reject(err); } };

      recognizer.recognized = (_: any, e: any) => {
        try {
          const json = e.result?.properties?.getProperty(sdk.PropertyId.SpeechServiceResponse_JsonResult);
          if (json) aggregate(json);
        } catch {}
      };
      recognizer.sessionStopped = () => {
        recognizer.stopContinuousRecognitionAsync(
          () => safeResolve(),
          (err: any) => safeResolve()
        );
      };
      recognizer.canceled = (_: any, e: any) => {
        console.warn('Azure recognition canceled:', e?.errorDetails || 'no details');
        recognizer.stopContinuousRecognitionAsync(
          () => safeResolve(),
          (err: any) => safeResolve()
        );
      };
      recognizer.startContinuousRecognitionAsync(
        () => {},
        (err: any) => safeReject(err)
      );
      // Hard timeout to avoid hanging (e.g., 90s)
      setTimeout(() => safeResolve(), 90000);
    });

    // Merge results by concatenating NBest arrays and words where possible
    const merged: any = { NBest: [], RecognizedResults: results.length };
    const words: any[] = [];
    const paList: any[] = [];
    results.forEach(r => {
      const nbest = r?.NBest?.[0];
      if (nbest?.Words) words.push(...nbest.Words);
      if (nbest?.PronunciationAssessment) paList.push(nbest.PronunciationAssessment);
    });
    merged.NBest.push({ Words: words });
    // If nothing recognized, return a helpful error
    if (results.length === 0 && words.length === 0) {
      return NextResponse.json({ error: 'No speech recognized. Please try speaking closer to the mic or check audio quality.' }, { status: 400 });
    }
    if (paList.length) {
      const avg = (getter: (p: any) => number | null) => {
        const vals = paList.map(getter).filter((v: any) => typeof v === 'number') as number[];
        if (!vals.length) return undefined;
        return vals.reduce((a, b) => a + b, 0) / vals.length;
      };
      const acc = avg(p => p.AccuracyScore);
      const flu = avg(p => p.FluencyScore);
      const comp = avg(p => p.CompletenessScore);
      const pros = avg(p => p.ProsodyScore);
      merged.PronunciationAssessment = {
        ...(acc !== undefined ? { AccuracyScore: acc } : {}),
        ...(flu !== undefined ? { FluencyScore: flu } : {}),
        ...(comp !== undefined ? { CompletenessScore: comp } : {}),
        ...(pros !== undefined ? { ProsodyScore: pros } : {}),
      };
    }

    // Derive actionable, per-audio suggestions
    const lowThreshold = 85;
    const topLow = words
      .filter((w: any) => typeof w?.PronunciationAssessment?.AccuracyScore === 'number')
      .map((w: any) => ({
        word: w.Word,
        score: Math.round(w.PronunciationAssessment.AccuracyScore / 10) * 10, // normalize-ish
        raw: w.PronunciationAssessment.AccuracyScore,
      }))
      .filter((w: any) => w.raw < lowThreshold)
      .slice(0, 20);

    const uniqueLowWords: string[] = [];
    const seen = new Set<string>();
    topLow.forEach((w: any) => {
      const key = (w.word || '').toLowerCase();
      if (key && !seen.has(key)) { seen.add(key); uniqueLowWords.push(w.word); }
    });

    // Heuristic drill detection
    const hasFinalConsonantIssues = uniqueLowWords.some(w => /[tdsz]$/.test(w?.toLowerCase?.() || ''));
    const sibilantCandidates = uniqueLowWords.filter(w => /s|sh/.test(w?.toLowerCase?.() || '')).length >= 3;
    const clusterCandidates = uniqueLowWords.some(w => /^(sp|st|sk|spr|spl)/.test(w?.toLowerCase?.() || ''));
    const pa = merged.PronunciationAssessment || {};
    const fluencyLow = typeof pa.FluencyScore === 'number' && pa.FluencyScore < 80;
    const prosodyLow = typeof pa.ProsodyScore === 'number' && pa.ProsodyScore < 80;

    const speechSuggestions: string[] = [];
    if (uniqueLowWords.length) {
      speechSuggestions.push(`Focus on these words: ${uniqueLowWords.slice(0, 10).join(', ')}`);
    }
    if (hasFinalConsonantIssues) {
      speechSuggestions.push('Close final consonants (t/d/s/z). Drill: left, checked, facts, used, spreads — hold last sound briefly.');
    }
    if (sibilantCandidates) {
      speechSuggestions.push('Sibilants: s vs sh. Minimal pairs 2 min: so/show, sip/ship, see/she.');
    }
    if (clusterCandidates) {
      speechSuggestions.push('Consonant clusters: sp/st/sk. Drill: sparks, specific, spread — keep both consonants.');
    }
    if (fluencyLow) {
      speechSuggestions.push('Fluency: add micro-pauses every 8–12 words and avoid rushing through lists.');
    }
    if (prosodyLow) {
      speechSuggestions.push('Prosody: emphasize 1–2 keywords per clause; land sentences with a slight downward pitch.');
    }

    merged.SpeechSuggestions = speechSuggestions;
    merged.LowAccuracyWords = uniqueLowWords.slice(0, 20);

    return NextResponse.json({
      pronunciationFeedback: merged,
      recognizedText: recognizedTexts.join(' ').trim(),
      audioUrl,
    });
  } catch (error: any) {
    console.error('Azure Speech API error:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}


