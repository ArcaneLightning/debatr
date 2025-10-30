import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import { GoogleGenerativeAI } from "@google/generative-ai";

const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const bucket = 'user-audio'; // Change if bucket is different

export async function POST(req: NextRequest) {
  console.log('POST /api/transcribe called');
  try {
    // Parse JSON body for audioUrl (Supabase Storage path) and userId
    const body = await req.json();
    console.log('Request body:', body);
    const { audioUrl, userId, type, topic, context } = body;
    if (!audioUrl || !userId) {
      console.error('Missing audioUrl or userId');
      return NextResponse.json({ error: 'audioUrl and userId are required' }, { status: 400 });
    }

    // Fetch user profile for context
    const supabase = createClient(supabaseUrl, supabaseServiceKey);
    let userProfile = null;
    try {
      const { data: profileData, error: profileError } = await supabase
        .from('profile')
        .select('name, bio')
        .eq('user_id', userId)
        .single();
      if (!profileError && profileData) {
        userProfile = profileData;
      }
    } catch (e) {
      // Ignore profile fetch errors, fallback to defaults
    }
    const speakerName = userProfile?.name || 'Unknown Speaker';
    const speakerDesc = userProfile?.bio || 'No description available.';
    const topicText = topic || 'Unknown Topic';

    // --- AssemblyAI Transcription ---
    const transcriptRes = await fetch('https://api.assemblyai.com/v2/transcript', {
      method: 'POST',
      headers: {
        'authorization': process.env.ASSEMBLYAI_API_KEY!,
        'content-type': 'application/json',
      },
      body: JSON.stringify({
        audio_url: audioUrl,
        speaker_labels: true
      }),
    });
    console.log('AssemblyAI transcriptRes.ok:', transcriptRes.ok);
    if (!transcriptRes.ok) {
      const err = await transcriptRes.text();
      console.error('AssemblyAI transcription failed:', err);
      return NextResponse.json({ error: 'AssemblyAI transcription failed: ' + err }, { status: 500 });
    }
    const transcriptData = await transcriptRes.json();
    console.log('AssemblyAI transcriptData:', transcriptData);
    const transcriptId = transcriptData.id;

    // Poll for completion
    let status = transcriptData.status;
    let pollResult = transcriptData;
    while (status !== 'completed' && status !== 'error') {
      await new Promise(res => setTimeout(res, 2000));
      const pollRes = await fetch(`https://api.assemblyai.com/v2/transcript/${transcriptId}`, {
        headers: { 'authorization': process.env.ASSEMBLYAI_API_KEY! },
      });
      pollResult = await pollRes.json();
      status = pollResult.status;
      console.log('Polling AssemblyAI status:', status);
    }
    if (status === 'error') {
      console.error('AssemblyAI returned error status:', pollResult);
      return NextResponse.json({ error: 'AssemblyAI transcription error', details: pollResult }, { status: 500 });
    }
    const transcriptResult = pollResult;
    console.log('Final transcriptResult:', transcriptResult);

    // --- Gemini Transcript Analysis ---
    const GEMINI_API_KEY = process.env.GEMINI_API_KEY;
    let geminiFeedback = null;
    let geminiAnalysisText = null;
    try {
      if (transcriptResult.text && GEMINI_API_KEY) {
        const genAI = new GoogleGenerativeAI(GEMINI_API_KEY);
        const model = genAI.getGenerativeModel({ model: "gemini-2.5-pro" });
        const speechType = type || 'speech';
        
        // Determine specific debate format instructions
        let formatSpecificSection = '';
        let debateSection = '';
        
        if (speechType === 'lincoln-douglas') {
          formatSpecificSection = `\nFormat-Specific Analysis (Lincoln Douglas Debate):\n- Value/Criterion Framework: How effectively did the speaker establish and defend their value premise and criterion?\n- Philosophical Depth: Did the speaker engage with moral or philosophical principles? How well?\n- Case Structure: Evaluate the organization of contentions and their link to the value/criterion.\n- Cross-Examination: If applicable, how effectively did the speaker question or respond to questioning?\n- Score (1-10): LD Framework & Philosophy`;
          debateSection = `\n3. Debate Analysis:\nPoints of Clash and Rebuttal:\n- What were the key points of disagreement?\n- How effectively were opposing arguments addressed?\n- Score (1-10): Rebuttal & Interaction\n\nDemeanor and Speaking Style:\n- Was the delivery confident and persuasive?\n- How was the professional demeanor maintained?\n- Score (1-10): Demeanor`;
        } else if (speechType === 'public-forum') {
          formatSpecificSection = `\nFormat-Specific Analysis (Public Forum Debate):\n- Accessibility: How well did the speaker make complex arguments accessible to a lay audience?\n- Evidence Quality: Evaluate the use of recent, credible sources and statistics.\n- Teamwork: If partnered, how well did the speaker coordinate with their teammate?\n- Crossfire Performance: How effectively did the speaker engage in crossfire exchanges?\n- Score (1-10): PF Format & Evidence`;
          debateSection = `\n3. Debate Analysis:\nPoints of Clash and Rebuttal:\n- What were the key points of disagreement?\n- How effectively were opposing arguments addressed?\n- Score (1-10): Rebuttal & Interaction\n\nDemeanor and Speaking Style:\n- Was the delivery confident and persuasive?\n- How was the professional demeanor maintained?\n- Score (1-10): Demeanor`;
        } else if (speechType === 'general-debate') {
          debateSection = `\n3. Debate Analysis:\nPoints of Clash and Rebuttal:\n- What were the key points of disagreement?\n- How effectively were opposing arguments addressed?\n- Did the speaker find common ground or points of agreement?\n- Score (1-10): Rebuttal & Interaction\n\nDemeanor and Speaking Style:\n- Was the delivery respectful yet assertive?\n- Who appeared more confident and in control?\n- Score (1-10): Demeanor`;
        }
        // Build prompt based on format
        const isDebate = ['lincoln-douglas', 'public-forum', 'general-debate'].includes(speechType);
        const formatName = speechType === 'lincoln-douglas' ? 'Lincoln Douglas Debate' :
                          speechType === 'public-forum' ? 'Public Forum Debate' :
                          speechType === 'general-debate' ? 'General Debate' :
                          'Speech';
        
        // Build context-specific information string
        let contextInfo = '';
        if (context) {
          if (speechType === 'lincoln-douglas') {
            contextInfo = `\n\nAdditional LD Context:
- Side: ${context.side || 'Not specified'}
- Value: ${context.value || 'Not specified'}
- Value Criterion: ${context.criterion || 'Not specified'}
- Case Structure: ${context.caseStructure || 'Not specified'}
- Round Type: ${context.roundType || 'Not specified'}
- Opponent Case: ${context.opponentCase || 'Not specified'}
- Judge Paradigm: ${context.judgeParadigm || 'Not specified'}`;
          } else if (speechType === 'public-forum') {
            contextInfo = `\n\nAdditional PF Context:
- Side: ${context.side || 'Not specified'}
- Speech Type: ${context.speechType || 'Not specified'}
- Round Flow: ${context.roundFlow || 'Not specified'}
- Resolution Version: ${context.resolutionVersion || 'Not specified'}
- Judge Type: ${context.judgeType || 'Not specified'}
- Partner Roles: ${context.partnerRoles || 'Not specified'}`;
          }
        }
        
        const prompt = `In-Depth Analysis of a ${formatName}

Objective: To conduct a thorough analysis of the following transcription. Your analysis should be comprehensive, covering the key arguments, rhetorical strategies, and overall effectiveness of the speaker(s). Be very strict and thorough.

1. Contextual Background:
Speaker(s): ${speakerName} - ${speakerDesc}
Topic: ${topicText}
Format: ${formatName}${contextInfo}

2. Core Analysis Instructions:

Argument and Evidence:
- What are the main arguments or claims made by the speaker? List them clearly.
- What type of evidence is used to support these arguments? (statistics, anecdotes, expert testimony, historical examples)
- Evaluate the quality and relevance of the evidence provided. Is it credible and well-supported?
- Are there any logical fallacies in their reasoning? (ad hominem, straw man, false dilemma)
- Score (1-10): Argument & Evidence

Rhetorical and Linguistic Devices:
- Identify and provide examples of rhetorical devices used (metaphors, similes, analogies, repetition, rhetorical questions, parallelism)
- Analyze the speaker's tone (passionate, academic, aggressive, conciliatory)
- How does the speaker's word choice (diction) and sentence structure (syntax) contribute to the overall message?
- Score (1-10): Rhetoric & Language

Emotional Appeals (Pathos):
- How does the speaker attempt to connect with the audience emotionally?
- What specific emotions do they try to evoke? (hope, fear, anger, patriotism)
- Provide specific examples of language or stories used to create emotional response
- Score (1-10): Emotional Appeal

Credibility and Authority (Ethos):
- How does the speaker establish their credibility or authority on the topic?
- Do they attempt to undermine the credibility of their opponent?
- Score (1-10): Credibility

Structure and Organization:
- How is the speech or argument structured? (problem-solution, cause-and-effect, chronological)
- Is the structure logical and easy to follow?
- Score (1-10): Structure${formatSpecificSection}${debateSection}

3. Concluding Summary:
- Overall Effectiveness: How effective was the speaker in achieving their goals?
- Persuasiveness: How persuasive was the argument?
- Strengths and Weaknesses: Summarize key strengths and weaknesses
- Key Takeaways: Most important ideas or moments
- Score (1-10): Overall Effectiveness

Output Format:
After your detailed written analysis, output a JSON object in the following format:
{
  "argument_evidence": score,
  "rhetoric_language": score,
  "emotional_appeal": score,
  "credibility": score,
  "structure": score,
  ${formatSpecificSection ? '"format_specific": score,\n  ' : ''}${isDebate ? '"rebuttal_interaction": score,\n  "demeanor": score,\n  ' : ''}"overall_effectiveness": score,
  "persuasiveness": score,
  "suggestions": [
    "Actionable suggestion 1",
    "Actionable suggestion 2",
    "Actionable suggestion 3",
    "Actionable suggestion 4"
  ]
}

Transcription:
${transcriptResult.text}`;
        const result = await model.generateContent(prompt);
        const geminiText = result.response.text();
        console.log('Gemini raw response:', geminiText);
        const jsonStart = geminiText.indexOf('{');
        if (jsonStart > 0) {
          geminiAnalysisText = geminiText.slice(0, jsonStart).trim();
        }
        try {
          geminiFeedback = JSON.parse(geminiText);
          console.log('Gemini parsed feedback:', geminiFeedback);
        } catch (e) {
          // Fallback: try to extract JSON from the response
          const match = geminiText.match(/\{[\s\S]*\}/);
          if (match) {
            geminiFeedback = JSON.parse(match[0]);
            console.log('Gemini parsed feedback (fallback):', geminiFeedback);
          } else {
            geminiFeedback = { error: "Failed to parse Gemini response", raw: geminiText };
            console.log('Gemini parse error, raw:', geminiText);
          }
        }
      }
    } catch (geminiError) {
      console.error("Gemini analysis error:", geminiError);
      geminiFeedback = { error: geminiError instanceof Error ? geminiError.message : String(geminiError) };
    }

    // --- Upload transcription to Supabase Storage ---
    // Save as .txt file next to the audio file
    const audioPath = audioUrl.replace(/^.*\/user-audio\//, '');
    const transcriptionFileName = audioPath.replace(/\.[^/.]+$/, '') + '.txt';
    const transcriptionText = transcriptResult.text || JSON.stringify(transcriptResult, null, 2);
    // Add logging before upload
    console.log('Uploading transcription to Supabase:', {
      bucket,
      transcriptionFileName,
      transcriptionTextPreview: transcriptionText.slice(0, 100)
    });
    const { error } = await supabase.storage
      .from(bucket)
      .upload(transcriptionFileName, transcriptionText, {
        contentType: 'text/plain',
        upsert: true,
      });
    if (error) {
      console.error('Supabase upload error:', error);
      return NextResponse.json({ error: 'Failed to upload transcription to Supabase', details: error }, { status: 500 });
    } else {
      console.log('Transcription upload successful:', transcriptionFileName);
    }
    const { data } = supabase.storage.from(bucket).getPublicUrl(transcriptionFileName);

    // --- Call local Flask analyzer instead of Azure analysis ---
    let analysis: any = null;
    try {
      const analyzerBase = process.env.ANALYZER_API_URL || 'http://127.0.0.1:5000';
      const analyzeRes = await fetch(`${analyzerBase}/analyze`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          audio_url: audioUrl,
          transcript_url: data.publicUrl,
          speaker: userId,
        }),
      });
      if (analyzeRes.ok) {
        analysis = await analyzeRes.json();
      } else {
        const errTxt = await analyzeRes.text();
        console.error('Analyzer error:', errTxt);
        analysis = { error: 'Analyzer failed', detail: errTxt };
      }
    } catch (e: any) {
      console.error('Analyzer call failed:', e);
      analysis = { error: 'Analyzer call failed', detail: String(e?.message || e) };
    }

    // --- Update dashboard, analytics, and profile stats ---
    try {
      // Fetch current dashboard row
      const { data: dashboardRow } = await supabase
        .from('dashboard')
        .select('*')
        .eq('user_id', userId)
        .single();
      // Fetch current analytics row
      const { data: analyticsRow } = await supabase
        .from('analytics')
        .select('*')
        .eq('user_id', userId)
        .single();
      // Fetch current profile row
      const { data: profileRow } = await supabase
        .from('profile')
        .select('*')
        .eq('user_id', userId)
        .single();
      // Get the latest score and duration
      const latestScore = geminiFeedback && typeof geminiFeedback.overall_effectiveness === 'number' ? geminiFeedback.overall_effectiveness : (geminiFeedback && typeof geminiFeedback.argument_evidence === 'number' ? geminiFeedback.argument_evidence : 8);
      const practiceDuration = transcriptResult.audio_duration ? Math.round(transcriptResult.audio_duration / 60) : 3; // fallback 3 min
      // --- Upsert dashboard ---
      if (dashboardRow) {
        const newTotalSpeeches = (dashboardRow.total_speeches || 0) + 1;
        const prevTotal = dashboardRow.total_speeches || 0;
        const prevAvg = parseFloat(dashboardRow.average_score || '0');
        const newAvg = ((prevAvg * prevTotal) + latestScore) / (newTotalSpeeches);
        const newPracticeHours = (dashboardRow.practice_hours || 0) + (practiceDuration / 60);
        await supabase.from('dashboard').update({
          total_speeches: newTotalSpeeches,
          average_score: newAvg.toFixed(2),
          practice_hours: Math.round(newPracticeHours),
          weekly_progress: (dashboardRow.weekly_progress || 0) + 1,
          recent_activities: [
            { id: Date.now(), date: new Date().toISOString(), type: 'speech', score: latestScore, title: topicText, duration: `${practiceDuration} min` },
            ...(dashboardRow.recent_activities || []).slice(0, 4)
          ]
        }).eq('user_id', userId);
      } else {
        await supabase.from('dashboard').insert({
          user_id: userId,
          total_speeches: 1,
          average_score: latestScore,
          practice_hours: Math.round(practiceDuration / 60),
          weekly_goal: 5,
          weekly_progress: 1,
          recent_activities: [
            { id: Date.now(), date: new Date().toISOString(), type: 'speech', score: latestScore, title: topicText, duration: `${practiceDuration} min` }
          ],
          quick_actions: [
            { icon: 'Mic', color: 'bg-blue-500/20', title: 'Start Practice', description: 'Begin a new speech session' },
            { icon: 'Users', color: 'bg-green-500/20', title: 'Join Debate', description: 'Find an active debate room' },
            { icon: 'BarChart3', color: 'bg-purple-500/20', title: 'View Analytics', description: 'Check your progress' }
          ]
        });
      }
      // --- Upsert analytics ---
      if (analyticsRow) {
        const newTotalSessions = (analyticsRow.key_metrics?.total_sessions || 0) + 1;
        const prevAvg = parseFloat(analyticsRow.key_metrics?.average_score || '0');
        const prevTotal = analyticsRow.key_metrics?.total_sessions || 0;
        const newAvg = ((prevAvg * prevTotal) + latestScore) / (newTotalSessions);
        const newPracticeHours = (analyticsRow.key_metrics?.practice_hours || 0) + (practiceDuration / 60);
        await supabase.from('analytics').update({
          key_metrics: {
            ...analyticsRow.key_metrics,
            total_sessions: newTotalSessions,
            average_score: newAvg.toFixed(2),
            practice_hours: Math.round(newPracticeHours)
          },
          performance_data: {
            ...analyticsRow.performance_data,
            overall: newAvg
          },
          weekly_progress: Array.isArray(analyticsRow.weekly_progress)
            ? analyticsRow.weekly_progress.map((d: any) => d.day === (new Date().toLocaleString('en-US', { weekday: 'short' }))
                ? { ...d, speeches: (d.speeches || 0) + 1, score: latestScore }
                : d)
            : analyticsRow.weekly_progress
        }).eq('user_id', userId);
      } else {
        await supabase.from('analytics').insert({
          user_id: userId,
          performance_data: { overall: latestScore },
          weekly_progress: [],
          top_topics: [],
          achievements: [],
          performance_times: [],
          improvement_areas: [],
          key_metrics: {
            win_rate: 0,
            average_score: latestScore,
            practice_hours: Math.round(practiceDuration / 60),
            total_sessions: 1
          }
        });
      }
      // --- Upsert profile ---
      if (profileRow) {
        const stats = profileRow.stats || {};
        const newTotalSessions = (stats.totalSessions || 0) + 1;
        const prevAvg = parseFloat(stats.averageScore || '0');
        const prevTotal = stats.totalSessions || 0;
        const newAvg = ((prevAvg * prevTotal) + latestScore) / (newTotalSessions);
        const newTotalHours = (stats.totalHours || 0) + (practiceDuration / 60);
        await supabase.from('profile').update({
          stats: {
            ...stats,
            totalSessions: newTotalSessions,
            averageScore: newAvg.toFixed(2),
            totalHours: Math.round(newTotalHours)
          }
        }).eq('user_id', userId);
      } else {
        await supabase.from('profile').insert({
          user_id: userId,
          name: speakerName,
          email: '',
          level: 'Beginner',
          points: 0,
          rank: 'New',
          bio: '',
          preferences: {},
          achievements: [],
          stats: {
            rank: 'New',
            streak: 0,
            winRate: 0,
            totalHours: Math.round(practiceDuration / 60),
            averageScore: latestScore,
            totalSessions: 1
          },
          notifications: {}
        });
      }
    } catch (statsError) {
      console.error('Failed to upsert dashboard/analytics/profile stats:', statsError);
    }

    console.log('Returning response:', {
      transcription: transcriptResult,
      transcriptionUrl: data.publicUrl,
      audioUrl,
    });
    return NextResponse.json({
      transcription: transcriptResult,
      transcriptionUrl: data.publicUrl,
      audioUrl,
      geminiFeedback,
      geminiAnalysisText,
      analysis,
    });
  } catch (error) {
    console.error('Caught error in /api/transcribe:', error);
    return NextResponse.json({ error: (error as Error).message }, { status: 500 });
  }
} 