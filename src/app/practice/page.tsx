'use client';

import { usePracticeData } from '../../hooks/usePracticeData';
import { 
  Mic, 
  MicOff, 
  Play, 
  Pause, 
  RotateCcw, 
  Download,
  Volume2,
  Target,
  Clock,
  Star,
  MessageSquare,
  BarChart3,
  Upload,
  X,
  Trash2
} from 'lucide-react';
import ProtectedRoute from '../../components/ProtectedRoute';
import { useEffect, useState, useRef, useMemo } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import ReactMarkdown from 'react-markdown';
import { getAzureSpeechFeedback } from '../../hooks/usePracticeData';

export default function Practice() {
  const {
    isRecording,
    setIsRecording,
    isPlaying,
    setIsPlaying,
    currentMode,
    setCurrentMode,
    practiceTime,
    setPracticeTime,
    feedback,
    setFeedback,
    isAnalyzing,
    setIsAnalyzing,
    audioRef,
    timerRef,
    practiceModes,
    uploadedAudio,
    setUploadedAudio,
    customTopic,
    setCustomTopic,
    fileInputRef,
    handleFileUpload,
    removeUploadedAudio,
    getCurrentTopic,
    startRecording,
    stopRecording,
    playRecordedAudio,
    recordedAudio,
    setRecordedAudio,
    uploadedDuration,
    totalHours,
    mimeType,
    uploadAudioToSupabase,
    analyzeAudio,
    uploadError,
    setUploadError,
    practiceRecords,
    practiceLoading,
    practiceError,
    deletePracticeRecord,
    createPracticeRecord,
    // LD fields
    ldSide,
    setLdSide,
    ldValue,
    setLdValue,
    ldCriterion,
    setLdCriterion,
    ldCaseStructure,
    setLdCaseStructure,
    ldRoundType,
    setLdRoundType,
    ldOpponentCase,
    setLdOpponentCase,
    ldJudgeParadigm,
    setLdJudgeParadigm,
    // PF fields
    pfSide,
    setPfSide,
    pfSpeechType,
    setPfSpeechType,
    pfRoundFlow,
    setPfRoundFlow,
    pfResolutionVersion,
    setPfResolutionVersion,
    pfJudgeType,
    setPfJudgeType,
    pfPartnerRoles,
    setPfPartnerRoles,
  } = usePracticeData();

  const { user } = useAuth();
  console.log('Current user:', user); // Debug: log the current user
  const [uploadSuccessUrl, setUploadSuccessUrl] = useState<string | null>(null);
  const [modalOpen, setModalOpen] = useState<null | 'audio' | 'transcript'>(null);
  const [transcriptText, setTranscriptText] = useState<string | null>(null);
  const [modalRecord, setModalRecord] = useState<any | null>(null); // NEW: for history modal
  const [downloading, setDownloading] = useState(false);
  const [activeTab, setActiveTab] = useState<'practice' | 'history'>('practice');
  const [deletingId, setDeletingId] = useState<string | null>(null); // NEW: for delete loading
  const [deleteError, setDeleteError] = useState<string | null>(null); // NEW: for delete error
  const [downloadingId, setDownloadingId] = useState<string | null>(null); // NEW: for per-record download loading
  const [showBreakdownModal, setShowBreakdownModal] = useState(false);
  const breakdownRef = useRef<HTMLDivElement>(null);
  const [showGeminiModal, setShowGeminiModal] = useState(false);
  const [geminiAnalysisText, setGeminiAnalysisText] = useState<string | null>(null);
  const [azureFeedback, setAzureFeedback] = useState<any | null>(null);
  const [isAzureAnalyzing, setIsAzureAnalyzing] = useState(false);
  const [feedbackTab, setFeedbackTab] = useState<'content' | 'speech'>('content');
  const [showAzureRaw, setShowAzureRaw] = useState(false);
  // Smooth timer for recording UI
  const [smoothSeconds, setSmoothSeconds] = useState(0);
  const rafRef = useRef<number | null>(null);
  const startMsRef = useRef<number>(0);
  const [targetReached, setTargetReached] = useState(false);
  const tickCtxRef = useRef<AudioContext | null>(null);
  const [extendedSeconds, setExtendedSeconds] = useState(0);

  // Target seconds based on selected mode's configured minutes
  const targetSeconds = useMemo(() => {
    const found = practiceModes.find((m) => m.id === currentMode);
    return (found?.duration ?? 5) * 60;
  }, [practiceModes, currentMode]);
  const effectiveTargetSeconds = useMemo(() => targetSeconds + extendedSeconds, [targetSeconds, extendedSeconds]);

  // Circular progress ring constants
  const ringRadius = 52;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const ringProgress = effectiveTargetSeconds > 0 ? Math.min(smoothSeconds / effectiveTargetSeconds, 1) : 0;
  const ringStroke = targetReached ? '#34D399' : 'url(#recGrad)';
  const targetLabel = useMemo(() => (
    extendedSeconds === 0
      ? `${Math.round(targetSeconds / 60)}m`
      : `${Math.round(targetSeconds / 60)}m +${extendedSeconds}s`
  ), [targetSeconds, extendedSeconds]);

  // Helper to fetch transcript text
  const fetchTranscript = async (url: string) => {
    setTranscriptText(null);
    try {
      const res = await fetch(url);
      const text = await res.text();
      setTranscriptText(text);
    } catch {
      setTranscriptText('Failed to load transcript.');
    }
  };

  // Download helpers
  const downloadFile = async (url: string, filename: string) => {
    const response = await fetch(url);
    const blob = await response.blob();
    const blobUrl = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = blobUrl;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(blobUrl);
  };

  const handleDownload = async (type: 'audio' | 'transcript' | 'both') => {
    if (!feedback) return;
    setDownloading(true);
    try {
      if (type === 'audio' && feedback.audioUrl) {
        await downloadFile(feedback.audioUrl, 'practice-audio.mp3');
      } else if (type === 'transcript' && feedback.transcriptionUrl) {
        await downloadFile(feedback.transcriptionUrl, 'transcript.txt');
      } else if (type === 'both' && feedback.audioUrl && feedback.transcriptionUrl) {
        const JSZip = (await import('jszip')).default;
        const zip = new JSZip();
        // Fetch audio
        const audioRes = await fetch(feedback.audioUrl);
        const audioBlob = await audioRes.blob();
        zip.file('practice-audio.mp3', audioBlob);
        // Fetch transcript
        const transcriptRes = await fetch(feedback.transcriptionUrl);
        const transcriptText = await transcriptRes.text();
        zip.file('transcript.txt', transcriptText);
        // Generate zip
        const zipBlob = await zip.generateAsync({ type: 'blob' });
        const url = URL.createObjectURL(zipBlob);
        downloadFile(url, 'practice-session.zip');
        URL.revokeObjectURL(url);
      }
    } finally {
      setDownloading(false);
    }
  };

  // Download helpers for history tab
  const handleHistoryDownload = async (record: any, type: 'audio' | 'transcript' | 'both') => {
    setDownloadingId(record.id);
    try {
      if (type === 'audio' && record.audio_url) {
        await downloadFile(record.audio_url, 'practice-audio.mp3');
      } else if (type === 'transcript' && record.transcription_url) {
        await downloadFile(record.transcription_url, 'transcript.txt');
      } else if (type === 'both' && record.audio_url && record.transcription_url) {
        const JSZip = (await import('jszip')).default;
        const zip = new JSZip();
        // Fetch audio
        const audioRes = await fetch(record.audio_url);
        const audioBlob = await audioRes.blob();
        zip.file('practice-audio.mp3', audioBlob);
        // Fetch transcript
        const transcriptRes = await fetch(record.transcription_url);
        const transcriptText = await transcriptRes.text();
        zip.file('transcript.txt', transcriptText);
        // Generate zip
        const zipBlob = await zip.generateAsync({ type: 'blob' });
        const url = URL.createObjectURL(zipBlob);
        downloadFile(url, 'practice-session.zip');
        URL.revokeObjectURL(url);
      }
    } finally {
      setDownloadingId(null);
    }
  };

  const formatTime = (seconds: number) => {
    if (!Number.isFinite(seconds) || Number.isNaN(seconds)) return '0:00';
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  // Drive a fluid timer while recording using requestAnimationFrame
  useEffect(() => {
    if (isRecording) {
      startMsRef.current = performance.now() - practiceTime * 1000;
      const tick = () => {
        const elapsed = (performance.now() - startMsRef.current) / 1000;
        setSmoothSeconds(elapsed);
        rafRef.current = requestAnimationFrame(tick);
      };
      rafRef.current = requestAnimationFrame(tick);
      setTargetReached(false);
      setExtendedSeconds(0);
      return () => {
        if (rafRef.current) cancelAnimationFrame(rafRef.current);
      };
    }
    // when not recording, lock to the integer practiceTime
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    setSmoothSeconds(practiceTime);
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [isRecording, practiceTime]);

  // Reset extension on mode change
  useEffect(() => { setExtendedSeconds(0); }, [currentMode]);

  // Play a soft tick each second while recording
  useEffect(() => {
    if (!isRecording) return;
    if (practiceTime <= 0) return;
    try {
      if (!tickCtxRef.current) tickCtxRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
      const ctx = tickCtxRef.current;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = 1000;
      osc.connect(gain);
      gain.connect(ctx.destination);
      const now = ctx.currentTime;
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(0.2, now + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.05);
      osc.start(now);
      osc.stop(now + 0.06);
    } catch {}
  }, [practiceTime, isRecording]);

  // Vibrate and pulse when target duration is reached
  useEffect(() => {
    if (!isRecording) return;
    if (targetReached) return;
    if (effectiveTargetSeconds > 0 && smoothSeconds >= effectiveTargetSeconds) {
      setTargetReached(true);
      if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
        try { navigator.vibrate([120, 60, 120]); } catch {}
      }
      // Optional: celebratory chime
      try {
        if (!tickCtxRef.current) tickCtxRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
        const ctx = tickCtxRef.current;
        const o = ctx.createOscillator();
        const g = ctx.createGain();
        o.type = 'sine';
        o.frequency.setValueAtTime(660, ctx.currentTime);
        o.frequency.linearRampToValueAtTime(880, ctx.currentTime + 0.15);
        o.connect(g); g.connect(ctx.destination);
        const now = ctx.currentTime;
        g.gain.setValueAtTime(0.0001, now);
        g.gain.exponentialRampToValueAtTime(0.25, now + 0.05);
        g.gain.exponentialRampToValueAtTime(0.0001, now + 0.3);
        o.start(now); o.stop(now + 0.35);
      } catch {}
    }
  }, [smoothSeconds, isRecording, effectiveTargetSeconds, targetReached]);

  // Cleanup audio context
  useEffect(() => {
    return () => { try { tickCtxRef.current?.close(); } catch {} };
  }, []);

  // Set audio src when recordedAudio changes
  useEffect(() => {
    if (audioRef.current && recordedAudio) {
      const url = URL.createObjectURL(recordedAudio);
      (audioRef.current as HTMLAudioElement).src = url;
      return () => URL.revokeObjectURL(url);
    }
    if (audioRef.current && !recordedAudio) {
      (audioRef.current as HTMLAudioElement).src = '';
    }
  }, [recordedAudio, audioRef]);

  // Wrap analyzeAudio to also create a practice record after success
  const analyzeAndRecord = async (audioBlob: Blob) => {
    if (!user) {
      alert('No user logged in!');
      return;
    }
    setIsAnalyzing(true);
    setUploadSuccessUrl(null);
    try {
      // 1. Upload and analyze, get feedback directly
      const feedbackResult = await analyzeAudio(audioBlob, user.id, getCurrentTopic());
      // 2. After feedback is set, create a record in Supabase
      if (feedbackResult) {
        await createPracticeRecord({
          topic: getCurrentTopic(),
          mode: currentMode,
          audio_url: feedbackResult.audioUrl,
          created_at: new Date().toISOString(),
          feedback: {
            overallScore: feedbackResult.overallScore,
            categories: feedbackResult.categories,
            suggestions: feedbackResult.suggestions,
            transcript: feedbackResult.transcript,
          }
        });
        // 3. Immediately trigger Azure analysis in the background
        setIsAzureAnalyzing(true);
        setAzureFeedback(null);
        const referenceText = feedbackResult.transcript || '';
        console.log('Azure Speech Analysis: audioUrl', feedbackResult.audioUrl);
        console.log('Azure Speech Analysis: referenceText', referenceText);
        const result = await getAzureSpeechFeedback(feedbackResult.audioUrl, user.id, referenceText);
        console.log('Azure Speech Analysis: raw result', JSON.stringify(result, null, 2));
        setAzureFeedback(result);
        setIsAzureAnalyzing(false);
      }
    } catch (err) {
      alert('Upload, analysis, or saving failed: ' + ((err as Error).message || err));
    }
    setIsAnalyzing(false);
  };

  // Helper to download the full breakdown as a text file
  const downloadBreakdown = () => {
    if (!feedback) return;
    let text = 'AI Feedback Breakdown\n\n';
    text += `Overall Score: ${feedback.overallScore}/10\n\n`;
    text += 'Performance Breakdown:\n';
    Object.entries(feedback.categories)
      .filter(([category, score]) => typeof score === 'number' &&
        (currentMode === 'debate' || (category !== 'rebuttal_interaction' && category !== 'demeanor')))
      .forEach(([category, score]) => {
        text += `- ${category.replace(/_/g, ' ')}: ${score}/10\n`;
      });
    text += '\nSuggestions for Improvement:\n';
    feedback.suggestions.forEach((s, i) => {
      const suggestion = typeof s === 'object' && s !== null ? s.suggestion : s;
      text += `${i + 1}. ${suggestion}\n`;
    });
    const blob = new Blob([text], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'ai-feedback-breakdown.txt';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  // Helper to download the full Gemini analysis as a text file
  const downloadGeminiAnalysis = () => {
    if (!geminiAnalysisText) return;
    const blob = new Blob([geminiAnalysisText], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'gemini-analysis.txt';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  // New: Analyze with Azure after Gemini/AssemblyAI
  const analyzeWithAzure = async () => {
    if (!user || !feedback?.audioUrl) return;
    setIsAzureAnalyzing(true);
    setAzureFeedback(null);
    // Optionally, pass transcript as referenceText for read-aloud
    const referenceText = feedback.transcript || '';
    const result = await getAzureSpeechFeedback(feedback.audioUrl, user.id, referenceText);
    setAzureFeedback(result);
    setIsAzureAnalyzing(false);
  };

  useEffect(() => {
    if (azureFeedback && azureFeedback.pronunciationFeedback) {
      console.log('Raw Azure Pronunciation Feedback:', azureFeedback.pronunciationFeedback);
    }
  }, [azureFeedback]);

  // Helper to split text into sentences (fallback if no util)
  function splitSentences(text: string) {
    return text.match(/[^.!?]+[.!?]+/g) || [text];
  }

  // Compute Azure overall and category scores out of 10
  const azurePron = azureFeedback?.pronunciationFeedback?.PronunciationAssessment;
  const azureScores = azurePron ? {
    Accuracy: azurePron.AccuracyScore != null ? Math.round(azurePron.AccuracyScore / 10) : null,
    Fluency: azurePron.FluencyScore != null ? Math.round(azurePron.FluencyScore / 10) : null,
    Completeness: azurePron.CompletenessScore != null ? Math.round(azurePron.CompletenessScore / 10) : null,
    Prosody: azurePron.ProsodyScore != null ? Math.round(azurePron.ProsodyScore / 10) : null,
  } : {};
  const azureScoreValues = Object.values(azureScores).filter(v => typeof v === 'number');
  const azureAvgScore = azureScoreValues.length ? Math.round(azureScoreValues.reduce((a, b) => a + b, 0) / azureScoreValues.length) : null;

  return (
    <ProtectedRoute>
      <div className="min-h-screen bg-gray-900 text-white">
        {/* Header */}
        <div className="border-b border-gray-800 bg-gray-900/50 backdrop-blur-sm">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
                  Speech Practice
                </h1>
                <p className="text-gray-400 mt-1">Practice your speaking skills with AI feedback</p>
              </div>
              <div className="flex items-center space-x-4">
                <div className="relative overflow-hidden">
                  <div className="absolute -inset-0.5 rounded-xl bg-gradient-to-r from-blue-500 via-indigo-500 to-purple-500 opacity-60 blur-sm"></div>
                  <div className="relative rounded-xl px-5 py-3 bg-gray-800/70 backdrop-blur-md border border-white/10 shadow-lg flex items-center gap-3">
                    <Clock className="w-5 h-5 text-blue-300" />
                    <div>
                      <div className="text-xs uppercase tracking-wider text-gray-300">Total Practice Time</div>
                      <div className="text-2xl font-extrabold text-white drop-shadow-sm">
                        {totalHours} <span className="text-gray-300 text-base font-semibold">h</span>
                      </div>
                    </div>
                    {/* shimmer */}
                    <span className="pointer-events-none absolute -left-1/3 top-0 h-full w-1/2 bg-gradient-to-r from-transparent via-white/10 to-transparent transform skew-x-[-20deg] animate-[shimmer_2.5s_infinite]"></span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {/* Tabs */}
          <div className="flex space-x-1 bg-gray-800/50 rounded-lg p-1 mb-8">
            <button
              onClick={() => setActiveTab('practice')}
              className={`flex-1 py-2 px-4 rounded-md transition-colors ${
                activeTab === 'practice'
                  ? 'bg-blue-500 text-white'
                  : 'text-gray-400 hover:text-white'
              }`}
            >
              Practice
            </button>
            <button
              onClick={() => setActiveTab('history')}
              className={`flex-1 py-2 px-4 rounded-md transition-colors ${
                activeTab === 'history'
                  ? 'bg-blue-500 text-white'
                  : 'text-gray-400 hover:text-white'
              }`}
            >
              History
            </button>
          </div>

          {/* Tab Content */}
          {activeTab === 'practice' ? (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              {/* Practice Controls */}
              <div className="lg:col-span-2">
                <div className="bg-gray-800/50 backdrop-blur-sm rounded-xl p-8 border border-gray-700">
                  {/* Mode Selection */}
                  <div className="mb-8">
                    <h2 className="text-xl font-semibold mb-4">Practice Mode</h2>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                      {practiceModes.map((mode) => (
                        <div
                          key={mode.id}
                          onClick={() => setCurrentMode(mode.id)}
                          className={`p-4 rounded-lg border cursor-pointer transition-all duration-300 ${
                            currentMode === mode.id
                              ? 'border-blue-500 bg-blue-500/20'
                              : 'border-gray-700 bg-gray-800/50 hover:border-gray-600'
                          }`}
                        >
                          <mode.icon className="w-6 h-6 mb-2 text-blue-400" />
                          <div className="text-sm font-medium">{mode.name}</div>
                          <div className="text-xs text-gray-400">{mode.duration} min</div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Topic Selection */}
                  <div className="mb-8">
                    <h2 className="text-xl font-semibold mb-4">Your Topic</h2>
                    <input
                      type="text"
                      value={customTopic}
                      onChange={(e) => setCustomTopic(e.target.value)}
                      placeholder="Enter your topic or resolution..."
                      className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                    />
                    <div className="text-sm text-gray-400 mt-2">
                      {currentMode === 'lincoln-douglas' && 'Enter a value resolution (e.g., "Resolved: Justice ought to be valued above order")'}
                      {currentMode === 'public-forum' && 'Enter a policy topic (e.g., "The US should significantly increase infrastructure spending")'}
                      {currentMode === 'general-speech' && 'Enter any topic you want to speak about'}
                      {currentMode === 'general-debate' && 'Enter a debate topic or question'}
                    </div>
                  </div>

                  {/* LD-Specific Fields */}
                  {currentMode === 'lincoln-douglas' && (
                    <div className="mb-8 bg-gray-800/30 rounded-lg p-6 border border-gray-700">
                      <h2 className="text-xl font-semibold mb-4">Lincoln Douglas Details</h2>
                      <div className="space-y-4">
                        <div>
                          <label className="block text-sm font-medium mb-2">Side</label>
                          <select
                            value={ldSide}
                            onChange={(e) => setLdSide(e.target.value as 'affirmative' | 'negative')}
                            className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2 text-white"
                          >
                            <option value="affirmative">Affirmative</option>
                            <option value="negative">Negative</option>
                          </select>
                        </div>
                        <div>
                          <label className="block text-sm font-medium mb-2">Value</label>
                          <input
                            type="text"
                            value={ldValue}
                            onChange={(e) => setLdValue(e.target.value)}
                            placeholder="e.g., Justice, Morality, Welfare"
                            className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2 text-white placeholder-gray-500 focus:outline-none focus:border-blue-500"
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium mb-2">Value Criterion (optional)</label>
                          <input
                            type="text"
                            value={ldCriterion}
                            onChange={(e) => setLdCriterion(e.target.value)}
                            placeholder="e.g., Individual worth, Deontological ethics"
                            className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2 text-white placeholder-gray-500 focus:outline-none focus:border-blue-500"
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium mb-2">Case Structure</label>
                          <textarea
                            value={ldCaseStructure}
                            onChange={(e) => setLdCaseStructure(e.target.value)}
                            placeholder="Clarify which portions are: Intro, Definitions, Framework, Contention(s), Rebuttal, Voters"
                            className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2 text-white placeholder-gray-500 focus:outline-none focus:border-blue-500 min-h-[80px]"
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium mb-2">Round Type & Speech Segment</label>
                          <input
                            type="text"
                            value={ldRoundType}
                            onChange={(e) => setLdRoundType(e.target.value)}
                            placeholder="e.g., Affirmative Constructive, NC, 1AR"
                            className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2 text-white placeholder-gray-500 focus:outline-none focus:border-blue-500"
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium mb-2">Opponent Case (optional)</label>
                          <textarea
                            value={ldOpponentCase}
                            onChange={(e) => setLdOpponentCase(e.target.value)}
                            placeholder="Describe opponent's case for clash and refutation scoring"
                            className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2 text-white placeholder-gray-500 focus:outline-none focus:border-blue-500 min-h-[80px]"
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium mb-2">Judge Paradigm (optional)</label>
                          <input
                            type="text"
                            value={ldJudgeParadigm}
                            onChange={(e) => setLdJudgeParadigm(e.target.value)}
                            placeholder="e.g., Policy-maker, Tabula Rasa, Games Player, Stock Issues"
                            className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2 text-white placeholder-gray-500 focus:outline-none focus:border-blue-500"
                          />
                        </div>
                      </div>
                    </div>
                  )}

                  {/* PF-Specific Fields */}
                  {currentMode === 'public-forum' && (
                    <div className="mb-8 bg-gray-800/30 rounded-lg p-6 border border-gray-700">
                      <h2 className="text-xl font-semibold mb-4">Public Forum Details</h2>
                      <div className="space-y-4">
                        <div>
                          <label className="block text-sm font-medium mb-2">Side</label>
                          <select
                            value={pfSide}
                            onChange={(e) => setPfSide(e.target.value as 'pro' | 'con')}
                            className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2 text-white"
                          >
                            <option value="pro">Pro</option>
                            <option value="con">Con</option>
                          </select>
                        </div>
                        <div>
                          <label className="block text-sm font-medium mb-2">Speech Type</label>
                          <input
                            type="text"
                            value={pfSpeechType}
                            onChange={(e) => setPfSpeechType(e.target.value)}
                            placeholder="e.g., Constructive, Rebuttal, Summary, Final Focus"
                            className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2 text-white placeholder-gray-500 focus:outline-none focus:border-blue-500"
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium mb-2">Current Round Flow</label>
                          <textarea
                            value={pfRoundFlow}
                            onChange={(e) => setPfRoundFlow(e.target.value)}
                            placeholder="Describe opponent claims to respond to"
                            className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2 text-white placeholder-gray-500 focus:outline-none focus:border-blue-500 min-h-[80px]"
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium mb-2">Resolution Version</label>
                          <input
                            type="text"
                            value={pfResolutionVersion}
                            onChange={(e) => setPfResolutionVersion(e.target.value)}
                            placeholder="Exact wording & month (e.g., Nov/Dec 2024)"
                            className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2 text-white placeholder-gray-500 focus:outline-none focus:border-blue-500"
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium mb-2">Judge Type</label>
                          <select
                            value={pfJudgeType}
                            onChange={(e) => setPfJudgeType(e.target.value)}
                            className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2 text-white"
                          >
                            <option value="">Select judge type</option>
                            <option value="lay">Lay</option>
                            <option value="flow">Flow</option>
                          </select>
                        </div>
                        <div>
                          <label className="block text-sm font-medium mb-2">Speaking Partner Roles (optional)</label>
                          <textarea
                            value={pfPartnerRoles}
                            onChange={(e) => setPfPartnerRoles(e.target.value)}
                            placeholder="Which parts belong to Speaker 1 vs Speaker 2"
                            className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2 text-white placeholder-gray-500 focus:outline-none focus:border-blue-500 min-h-[80px]"
                          />
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Total hours duplicated display removed - shown in header */}
                  {/* Audio Upload Section */}
                  <div className="mb-8">
                    <h2 className="text-xl font-semibold mb-4">Audio Input</h2>
                    <div className="bg-gray-800/30 rounded-lg p-6 border border-gray-700">
                      <div className="text-center">
                        <h3 className="text-lg font-medium mb-4">Upload Audio File</h3>
                        <p className="text-gray-400 mb-4">Upload a pre-recorded audio file for analysis</p>
                        
                        {/* Show upload error if present */}
                        {uploadError && (
                          <div className="text-red-500 mb-2 text-sm font-semibold">{uploadError}</div>
                        )}

                        <input
                          ref={fileInputRef}
                          type="file"
                          accept="audio/*"
                          onChange={e => {
                            setUploadSuccessUrl(null);
                            handleFileUpload(e);
                          }}
                          className="hidden"
                        />
                        
                        {!uploadedAudio ? (
                          <button
                            onClick={() => {
                              setUploadError(null);
                              fileInputRef.current?.click();
                            }}
                            className="bg-blue-500 hover:bg-blue-600 text-white px-6 py-3 rounded-lg transition-colors flex items-center space-x-2 mx-auto"
                          >
                            <Upload className="w-5 h-5" />
                            <span>Choose Audio File</span>
                          </button>
                        ) : (
                          <div className="bg-gray-700 rounded-lg p-4">
                            <div className="flex items-center justify-between">
                              <div className="flex items-center space-x-3 w-full">
                                <Volume2 className="w-5 h-5 text-blue-400" />
                                <div className="w-full text-center">
                                  <div className="font-medium">{uploadedAudio.name}</div>
                                  {uploadedDuration !== null && (
                                    <div className="inline-flex items-center justify-center px-2 py-0.5 rounded-full bg-gradient-to-r from-blue-500/10 to-purple-500/10 text-xs text-blue-200 border border-blue-400/30 mt-1">
                                      Duration: {formatTime(Math.round(uploadedDuration || 0))}
                                    </div>
                                  )}
                                  <div className="text-sm text-gray-400">
                                    {(uploadedAudio.size / 1024 / 1024).toFixed(2)} MB
                                  </div>
                                </div>
                              </div>
                              <button
                                onClick={removeUploadedAudio}
                                className="text-red-400 hover:text-red-300"
                              >
                                <X className="w-5 h-5" />
                              </button>
                            </div>
                            <button
                              onClick={async () => {
                                if (!user || !uploadedAudio) return;
                                await analyzeAndRecord(uploadedAudio);
                              }}
                              className="w-full mt-3 bg-green-500 hover:bg-green-600 text-white py-2 px-4 rounded-lg transition-colors"
                              disabled={isAnalyzing}
                            >
                              {isAnalyzing ? 'Analyzing...' : 'Analyze Uploaded Audio'}
                            </button>
                            {uploadSuccessUrl && (
                              <div className="mt-2 text-green-400 text-sm break-all">
                                Upload successful! <a href={uploadSuccessUrl} target="_blank" rel="noopener noreferrer" className="underline">View file</a>
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Audio Recording Section */}
                  <div className="mb-8">
                    <h2 className="text-xl font-semibold mb-4">Audio Recording</h2>
                    <div className="flex flex-col items-center space-y-4">
                      {isRecording && (
                        <div className="flex flex-col items-center">
                          <div className={`relative w-32 h-32 ${targetReached ? 'animate-[pulse_1.4s_ease-out_infinite]' : ''}`}>
                            <svg className="w-32 h-32 rotate-[-90deg]" viewBox="0 0 120 120">
                              <defs>
                                <linearGradient id="recGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                                  <stop offset="0%" stopColor="#60A5FA" />
                                  <stop offset="100%" stopColor="#A78BFA" />
                                </linearGradient>
                              </defs>
                              <circle cx="60" cy="60" r="52" stroke="#2f3542" strokeWidth="12" fill="none" />
                              <circle
                                cx="60"
                                cy="60"
                                r="52"
                                stroke={ringStroke as any}
                                strokeWidth="12"
                                strokeLinecap="round"
                                fill="none"
                                strokeDasharray={`${ringCircumference}`}
                                strokeDashoffset={`${(1 - ringProgress) * ringCircumference}`}
                              />
                            </svg>
                            <div className="absolute inset-0 flex items-center justify-center">
                              <span className="text-2xl font-semibold tracking-wider">{formatTime(smoothSeconds)}</span>
                            </div>
                          </div>
                          <div className="text-xs text-gray-400 mt-1 flex items-center gap-2">
                            <span>Recording</span>
                            <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-white/5 border border-white/10 text-[11px] text-gray-300">Target {targetLabel}</span>
                            {targetReached && (
                              <span className="text-green-400">Reached</span>
                            )}
                          </div>
                          {targetReached && (
                            <button
                              className="mt-2 text-xs px-3 py-1 rounded-full bg-gradient-to-r from-emerald-500 to-teal-500 text-white shadow hover:brightness-110"
                              onClick={() => {
                                setTargetReached(false);
                                setExtendedSeconds((s) => s + 30);
                              }}
                            >
                              +30s Extend
                            </button>
                          )}
                        </div>
                      )}
                      {!isRecording && !recordedAudio && (
                        <button
                          onClick={startRecording}
                          className="relative overflow-hidden group text-white px-6 py-3 rounded-lg flex items-center space-x-2 text-lg font-semibold bg-gradient-to-r from-blue-500 to-purple-500 shadow-lg"
                        >
                          <span className="absolute inset-0 bg-white/10 opacity-0 group-hover:opacity-100 transition-opacity" />
                          <Mic className="w-6 h-6 mr-2" />
                          <span>Record Speech</span>
                        </button>
                      )}
                      {isRecording && (
                        <button
                          onClick={stopRecording}
                          className="relative overflow-hidden text-white px-6 py-3 rounded-lg flex items-center space-x-2 text-lg font-semibold bg-gradient-to-r from-rose-500 to-orange-500 shadow-lg animate-pulse"
                        >
                          <MicOff className="w-6 h-6 mr-2" />
                          <span>Stop Recording</span>
                        </button>
                      )}
                      {recordedAudio && !isRecording && (
                        <div className="flex flex-col items-center space-y-2">
                          <audio ref={audioRef} controls className="w-full max-w-md" />
                          <div className="flex space-x-2">
                            <button
                              onClick={playRecordedAudio}
                              className="bg-green-500 hover:bg-green-600 text-white px-4 py-2 rounded-lg flex items-center space-x-2"
                            >
                              <Play className="w-5 h-5" />
                              <span>Play</span>
                            </button>
                            <button
                              onClick={() => {
                                setRecordedAudio(null);
                                setUploadSuccessUrl(null);
                              }}
                              className="bg-gray-700 hover:bg-gray-600 text-white px-4 py-2 rounded-lg flex items-center space-x-2"
                            >
                              <RotateCcw className="w-5 h-5" />
                              <span>Record Again</span>
                      </button>
                          <button
                              onClick={async () => {
                                if (!user) return;
                                await analyzeAndRecord(recordedAudio);
                              }}
                              className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded-lg flex items-center space-x-2"
                              disabled={isAnalyzing}
                            >
                              <Upload className="w-5 h-5" />
                              <span>{isAnalyzing ? 'Analyzing...' : 'Analyze'}</span>
                            </button>
                            {uploadSuccessUrl && (
                              <div className="mt-2 text-green-400 text-sm break-all">
                                Upload successful! <a href={uploadSuccessUrl} target="_blank" rel="noopener noreferrer" className="underline">View file</a>
                              </div>
                            )}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {/* Feedback Panel */}
              <div>
                <h2 className="text-xl font-semibold mb-6">AI Feedback</h2>
                {/* Feedback Tabs */}
                {feedback && (
                  <div className="flex space-x-2 mb-4">
                    <button
                      className={`px-4 py-2 rounded-t-lg font-semibold transition-colors ${feedbackTab === 'content' ? 'bg-blue-500 text-white' : 'bg-gray-700 text-gray-300 hover:bg-gray-600'}`}
                      onClick={() => setFeedbackTab('content')}
                    >
                      Content Analysis
                    </button>
                    <button
                      className={`px-4 py-2 rounded-t-lg font-semibold transition-colors ${feedbackTab === 'speech' ? 'bg-blue-500 text-white' : 'bg-gray-700 text-gray-300 hover:bg-gray-600'}`}
                      onClick={() => setFeedbackTab('speech')}
                    >
                      Speech Analysis
                    </button>
                  </div>
                )}
                {feedback && feedbackTab === 'content' && (
                  <div className="bg-gray-800/50 backdrop-blur-sm rounded-xl p-6 border border-gray-700 mb-6">
                    <div className="text-center mb-4">
                      <div className="text-3xl font-bold text-blue-400 mb-2">
                        {feedback.overallScore}/10
                      </div>
                      <div className="flex justify-center space-x-1">
                        {[...Array(5)].map((_, i) => (
                          <Star
                            key={i}
                            className={`w-5 h-5 ${i < Math.floor(feedback.overallScore / 2) ? 'text-yellow-400 fill-current' : 'text-gray-600'}`}
                          />
                        ))}
                      </div>
                    </div>
                    <div className="bg-gray-900/70 rounded-lg p-4 mb-4 border border-gray-700">
                      <div className="flex items-center justify-between mb-2">
                        <span className="font-semibold text-gray-200">Performance Breakdown</span>
                        <button
                          className="text-xs text-blue-400 underline ml-2 cursor-pointer hover:underline"
                          onClick={() => {
                            setModalRecord({ feedback, mode: currentMode });
                            setShowBreakdownModal(true);
                          }}
                          type="button"
                        >
                          View Full Breakdown
                        </button>
                      </div>
                      <div className="space-y-3">
                        {feedback?.categories && Object.entries(feedback.categories)
                          .filter(([category, score]) => typeof score === 'number' &&
                            (currentMode === 'debate' || (category !== 'rebuttal_interaction' && category !== 'demeanor')))
                          .map(([category, score]) => (
                            <div key={category}>
                              <div className="flex justify-between text-sm mb-1">
                                <span className="capitalize">{category.replace(/_/g, ' ')}</span>
                                <span className="text-blue-400">{score}/10</span>
                              </div>
                              <div className="w-full bg-gray-700 rounded-full h-2">
                                <div
                                  className="bg-gradient-to-r from-blue-500 to-purple-500 h-2 rounded-full"
                                  style={{ width: `${(score as number / 10) * 100}%` }}
                                ></div>
                              </div>
                            </div>
                          ))}
                      </div>
                    </div>
                    <div className="bg-gray-900/70 rounded-lg p-4 border border-gray-700 mb-4">
                      <span className="font-semibold text-gray-200 block mb-2">Suggestions for Improvement</span>
                      <ul className="space-y-2">
                        {feedback?.suggestions && feedback.suggestions.map((suggestion, index) => {
                          const text = typeof suggestion === 'object' && suggestion !== null ? suggestion.suggestion : String(suggestion);
                          return (
                            <li key={index} className="flex items-start space-x-2">
                              <div className="w-2 h-2 bg-blue-400 rounded-full mt-2 flex-shrink-0"></div>
                              <span className="text-sm text-gray-300">{text}</span>
                            </li>
                          );
                        })}
                      </ul>
                    </div>
                    <div className="flex space-x-3">
                      <button
                        className="flex-1 bg-blue-500 hover:bg-blue-600 text-white py-2 px-4 rounded-lg transition-colors"
                        onClick={() => {
                          setFeedback(null);
                          setRecordedAudio(null);
                          setUploadedAudio(null);
                          setUploadSuccessUrl(null);
                          setPracticeTime(0);
                        }}
                      >
                        Practice Again
                      </button>
                      {feedback && (
                        <div className="relative">
                          <button
                            className="bg-gray-700 hover:bg-gray-600 text-white p-2 rounded-lg transition-colors flex items-center justify-center"
                            disabled={downloading}
                            onClick={e => {
                              e.preventDefault();
                              const menu = document.getElementById('download-menu');
                              if (menu) menu.classList.toggle('hidden');
                            }}
                            aria-label="Download options"
                          >
                            <Download className="w-5 h-5" />
                          </button>
                          <div id="download-menu" className="hidden absolute right-0 z-10 bg-white text-black rounded shadow-lg mt-2 min-w-[160px]">
                            <button className="block w-full text-left px-4 py-2 hover:bg-gray-200" onClick={() => { handleDownload('audio'); document.getElementById('download-menu')?.classList.add('hidden'); }}>Download Audio</button>
                            <button className="block w-full text-left px-4 py-2 hover:bg-gray-200" onClick={() => { handleDownload('transcript'); document.getElementById('download-menu')?.classList.add('hidden'); }}>Download Transcript</button>
                            <button className="block w-full text-left px-4 py-2 hover:bg-gray-200" onClick={() => { handleDownload('both'); document.getElementById('download-menu')?.classList.add('hidden'); }}>Download Both (zip)</button>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                )}
                {feedback && feedbackTab === 'speech' && (
                  <div className="bg-gray-800/50 backdrop-blur-sm rounded-xl p-6 border border-gray-700 mb-6">
                    {isAzureAnalyzing ? (
                      <div className="text-blue-500">Analyzing speech delivery...</div>
                    ) : azureFeedback ? (
                      azureFeedback.error ? (
                        <div className="text-red-500">{azureFeedback.error}</div>
                      ) : (
                        <>
                          <div className="text-center mb-4">
                            <div className="text-3xl font-bold text-blue-400 mb-2">
                              {azureAvgScore !== null ? azureAvgScore : 'N/A'}/10
                            </div>
                            <div className="flex justify-center space-x-1">
                              {[...Array(5)].map((_, i) => (
                                <Star
                                  key={i}
                                  className={`w-5 h-5 ${azureAvgScore !== null && i < Math.floor(azureAvgScore / 2) ? 'text-yellow-400 fill-current' : 'text-gray-600'}`}
                                />
                              ))}
                            </div>
                          </div>
                          <div className="bg-gray-900/70 rounded-lg p-4 mb-4 border border-gray-700">
                            <div className="flex items-center justify-between mb-2">
                              <span className="font-semibold text-gray-200">Performance Breakdown</span>
                            </div>
                            <div className="space-y-3">
                              {Object.entries(azureScores).map(([category, score]) => (
                                score !== null && (
                                  <div key={category}>
                                    <div className="flex justify-between text-sm mb-1">
                                      <span className="capitalize">{category}</span>
                                      <span className="text-blue-400">{score}/10</span>
                                    </div>
                                    <div className="w-full bg-gray-700 rounded-full h-2">
                                      <div
                                        className="bg-gradient-to-r from-blue-500 to-purple-500 h-2 rounded-full"
                                        style={{ width: `${score * 10}%` }}
                                      ></div>
                                    </div>
                                  </div>
                                )
                              ))}
                            </div>
                          </div>
                          {/* Targeted Suggestions */}
                          {(azureFeedback?.pronunciationFeedback?.SpeechSuggestions?.length || 0) > 0 && (
                            <div className="bg-gray-900/70 rounded-lg p-4 mb-4 border border-gray-700">
                              <span className="font-semibold text-gray-200 block mb-2">Targeted Suggestions</span>
                              <ul className="space-y-2 list-disc list-inside">
                                {azureFeedback.pronunciationFeedback.SpeechSuggestions.map((s: string, idx: number) => (
                                  <li key={idx} className="text-sm text-gray-300">{s}</li>
                                ))}
                              </ul>
                            </div>
                          )}
                          {/* Focus Words */}
                          {(azureFeedback?.pronunciationFeedback?.LowAccuracyWords?.length || 0) > 0 && (
                            <div className="bg-gray-900/70 rounded-lg p-4 mb-4 border border-gray-700">
                              <span className="font-semibold text-gray-200 block mb-2">Focus Words</span>
                              <div className="flex flex-wrap gap-2">
                                {azureFeedback.pronunciationFeedback.LowAccuracyWords.map((w: string, idx: number) => (
                                  <span key={idx} className="px-2 py-1 text-xs rounded-full bg-white/5 border border-white/10 text-gray-300">{w}</span>
                                ))}
                              </div>
                            </div>
                          )}
                          {/* Sentence-level feedback (optional, if you want to split and show) */}
                          {/* <div className="bg-gray-900/70 rounded-lg p-4 border border-gray-700 mb-4">
                            <span className="font-semibold text-gray-200 block mb-2">Sentence-level Feedback</span>
                            <ul className="space-y-2">
                              {splitSentences(referenceText).map((sentence, idx) => (
                                <li key={idx} className="text-sm text-gray-300">{sentence}</li>
                              ))}
                            </ul>
                          </div> */}
                          <div className="bg-gray-900/70 rounded-lg p-4 border border-gray-700 mb-4">
                            <span className="font-semibold text-gray-200 block mb-2">Word-level Feedback</span>
                            <ul className="space-y-2">
                              {azureFeedback.pronunciationFeedback?.NBest && azureFeedback.pronunciationFeedback.NBest[0]?.Words && azureFeedback.pronunciationFeedback.NBest[0].Words.map((word: any, idx: number) => (
                                <li key={idx} className="flex items-start space-x-2">
                                  <div className="w-2 h-2 bg-blue-400 rounded-full mt-2 flex-shrink-0"></div>
                                  <span className="text-sm text-gray-300">{word.Word}: Accuracy {word.PronunciationAssessment?.AccuracyScore !== undefined ? Math.round(word.PronunciationAssessment.AccuracyScore / 10) : 'N/A'}/10</span>
                                </li>
                              ))}
                            </ul>
                          </div>
                          <div className="flex space-x-3">
                            <button
                              className="flex-1 bg-blue-500 hover:bg-blue-600 text-white py-2 px-4 rounded-lg transition-colors"
                              onClick={() => {
                                setFeedback(null);
                                setRecordedAudio(null);
                                setUploadedAudio(null);
                                setUploadSuccessUrl(null);
                                setPracticeTime(0);
                              }}
                            >
                              Practice Again
                            </button>
                            {feedback && (
                              <div className="relative">
                                <button
                                  className="bg-gray-700 hover:bg-gray-600 text-white p-2 rounded-lg transition-colors flex items-center justify-center"
                                  disabled={downloading}
                                  onClick={e => {
                                    e.preventDefault();
                                    const menu = document.getElementById('download-menu-azure');
                                    if (menu) menu.classList.toggle('hidden');
                                  }}
                                  aria-label="Download options"
                                >
                                  <Download className="w-5 h-5" />
                                </button>
                                <div id="download-menu-azure" className="hidden absolute right-0 z-10 bg-white text-black rounded shadow-lg mt-2 min-w-[160px]">
                                  <button className="block w-full text-left px-4 py-2 hover:bg-gray-200" onClick={() => { handleDownload('audio'); document.getElementById('download-menu-azure')?.classList.add('hidden'); }}>Download Audio</button>
                                  <button className="block w-full text-left px-4 py-2 hover:bg-gray-200" onClick={() => { handleDownload('transcript'); document.getElementById('download-menu-azure')?.classList.add('hidden'); }}>Download Transcript</button>
                                  <button className="block w-full text-left px-4 py-2 hover:bg-gray-200" onClick={() => { handleDownload('both'); document.getElementById('download-menu-azure')?.classList.add('hidden'); }}>Download Both (zip)</button>
                                </div>
                              </div>
                            )}
                          </div>
                        </>
                      )
                    ) : (
                      <div className="text-gray-500">No speech analysis available yet.</div>
                    )}
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <h2 className="text-xl font-semibold mb-6">Practice History</h2>
              {practiceLoading ? (
                <div className="text-gray-400 text-center">Loading history...</div>
              ) : practiceError ? (
                <div className="text-red-400 text-center">{practiceError}</div>
              ) : practiceRecords.length === 0 ? (
                <div className="text-gray-400 text-center">No practice history yet.</div>
              ) : (
                <div className="space-y-4">
                  {deleteError && (
                    <div className="text-red-400 text-center font-semibold">{deleteError}</div>
                  )}
                  {practiceRecords.map((record) => (
                    <div key={record.id} className="bg-gray-800/50 backdrop-blur-sm rounded-xl p-4 border border-gray-700 min-h-[96px] flex flex-col justify-between">
                      {/* Header row: topic (left), date (right) */}
                      <div className="flex items-start justify-between">
                        <span className="text-sm font-medium truncate">{record.topic || 'Untitled Topic'}</span>
                        <span className="text-xs text-gray-400 whitespace-nowrap">{new Date(record.created_at).toLocaleString()}</span>
                      </div>
                      {/* Footer row: score/mode (left), actions (right) */}
                      <div className="flex items-end justify-between mt-4">
                        <div className="flex items-center gap-4">
                          <span className="text-blue-400 text-sm">Score: {record.feedback?.overallScore ?? 'N/A'}</span>
                          <span className="text-gray-400 text-sm">Mode: {record.mode || 'N/A'}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          {record.audio_url && (
                            <button
                              onClick={() => { setModalOpen('audio'); setModalRecord(record); }}
                              className="text-blue-400 underline text-sm cursor-pointer hover:underline px-2 py-1 rounded transition-colors hover:bg-blue-900/20"
                              style={{ cursor: 'pointer' }}
                            >
                              Audio
                            </button>
                          )}
                          {record.feedback?.transcript && (
                            <button
                              onClick={async () => {
                                setModalOpen('transcript');
                                setModalRecord(record);
                                setTranscriptText(record.feedback.transcript);
                              }}
                              className="text-green-400 underline text-sm cursor-pointer hover:underline px-2 py-1 rounded transition-colors hover:bg-green-900/20"
                              style={{ cursor: 'pointer' }}
                            >
                              Transcript
                            </button>
                          )}
                          <div className="relative z-50">
                            <button
                              className="bg-gray-700 hover:bg-gray-600 text-white p-1 rounded transition-colors flex items-center justify-center"
                              disabled={downloadingId === record.id || (!record.audio_url && !record.transcription_url)}
                              onClick={e => {
                                e.preventDefault();
                                const menu = document.getElementById(`download-menu-${record.id}`);
                                if (menu) menu.classList.toggle('hidden');
                              }}
                              aria-label="Download options"
                              title="Download"
                            >
                              <Download className="w-5 h-5" />
                            </button>
                            <div id={`download-menu-${record.id}`} className="hidden absolute right-0 z-50 bg-white text-black rounded shadow-lg mt-2 min-w-[160px]">
                              <button className="block w-full text-left px-4 py-2 hover:bg-gray-200" onClick={() => { handleHistoryDownload(record, 'audio'); document.getElementById(`download-menu-${record.id}`)?.classList.add('hidden'); }}>Download Audio</button>
                              <button className="block w-full text-left px-4 py-2 hover:bg-gray-200" onClick={() => { handleHistoryDownload(record, 'transcript'); document.getElementById(`download-menu-${record.id}`)?.classList.add('hidden'); }}>Download Transcript</button>
                              <button className="block w-full text-left px-4 py-2 hover:bg-gray-200" onClick={() => { handleHistoryDownload(record, 'both'); document.getElementById(`download-menu-${record.id}`)?.classList.add('hidden'); }}>Download Both (zip)</button>
                            </div>
                          </div>
                          <button
                            onClick={async () => {
                              setDeleteError(null);
                              if (!window.confirm('Delete this practice record? This cannot be undone.')) return;
                              setDeletingId(record.id);
                              try {
                                await deletePracticeRecord(record.id);
                              } catch {
                                setDeleteError('Failed to delete record.');
                              }
                              setDeletingId(null);
                            }}
                            className={`p-1 rounded hover:bg-red-600/30 transition-colors ${deletingId === record.id ? 'opacity-50 pointer-events-none' : 'hover:text-red-400 text-red-300'}`}
                            disabled={deletingId === record.id}
                            title="Delete record"
                          >
                            <Trash2 className="w-5 h-5" />
                          </button>
                          <button
                            className="text-xs text-blue-400 underline px-2 py-1 rounded transition-colors hover:bg-blue-900/20"
                            style={{ cursor: 'pointer' }}
                            onClick={() => {
                              if (!record.feedback) return;
                              let text = 'AI Feedback Breakdown\n\n';
                              text += `Overall Score: ${record.feedback.overallScore}/10\n\n`;
                              text += 'Performance Breakdown:\n';
                              Object.entries(record.feedback.categories || {})
                                .filter(([category, score]) => typeof score === 'number' &&
                                  (record.mode === 'debate' || (category !== 'rebuttal_interaction' && category !== 'demeanor')))
                                .forEach(([category, score]) => {
                                  text += `- ${category.replace(/_/g, ' ')}: ${score}/10\n`;
                                });
                              text += '\nSuggestions for Improvement:\n';
                              (record.feedback.suggestions || []).forEach((s: any, i: number) => {
                                const suggestion = typeof s === 'object' && s !== null ? s.suggestion : s;
                                text += `${i + 1}. ${suggestion}\n`;
                              });
                              const blob = new Blob([text], { type: 'text/plain' });
                              const url = URL.createObjectURL(blob);
                              const a = document.createElement('a');
                              a.href = url;
                              a.download = 'ai-feedback-breakdown.txt';
                              document.body.appendChild(a);
                              a.click();
                              document.body.removeChild(a);
                              URL.revokeObjectURL(url);
                            }}
                          >
                            Download Breakdown
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Modal for audio/transcript and breakdown and Gemini analysis */}
          {modalOpen && (
            <div className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-50">
              <div className="bg-white rounded-lg p-6 max-w-lg w-full relative">
                <button className="absolute top-2 right-2 text-gray-500 hover:text-gray-700" onClick={() => { setModalOpen(null); setModalRecord(null); }}>&times;</button>
                {modalOpen === 'audio' && modalRecord?.audio_url && (
                  <audio src={modalRecord.audio_url} controls className="w-full" />
                )}
                {modalOpen === 'transcript' && (
                  <div className="whitespace-pre-wrap text-gray-900 max-h-96 overflow-y-auto">
                    {transcriptText === null ? 'Loading...' : transcriptText}
                  </div>
                )}
              </div>
            </div>
          )}
          {showBreakdownModal && modalRecord && (
            <div className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-50">
              <div className="bg-white text-black rounded-lg p-6 max-w-lg w-full relative max-h-[90vh] overflow-y-auto">
                <button className="absolute top-2 right-2 text-2xl text-gray-700 hover:text-gray-900" onClick={() => { setShowBreakdownModal(false); setModalRecord(null); }}>&times;</button>
                <h2 className="text-xl font-semibold mb-4">Full AI Feedback Breakdown</h2>
                <div className="mb-4">
                  <div className="font-bold mb-2">Overall Score: <span className="text-blue-500">{modalRecord.feedback?.overallScore}/10</span></div>
                  <div className="mb-2 font-semibold">Performance Breakdown:</div>
                  <ul className="mb-4">
                    {Object.entries(modalRecord.feedback?.categories || {})
                      .filter(([category, score]) => (typeof score === 'number') && (modalRecord.mode === 'debate' || (category !== 'rebuttal_interaction' && category !== 'demeanor')))
                      .map(([category, score]) => (
                        <li key={category} className="mb-1 flex justify-between">
                          <span className="capitalize">{category.replace(/_/g, ' ')}:</span>
                          <span className="text-blue-500">{String(score)}/10</span>
                        </li>
                      ))}
                  </ul>
                  <div className="mb-2 font-semibold">Suggestions for Improvement:</div>
                  <ul className="list-disc pl-5">
                    {(modalRecord.feedback?.suggestions || []).map((s: any, i: number) => {
                      const suggestion = typeof s === 'object' && s !== null ? s.suggestion : s;
                      return <li key={i} className="mb-1">{suggestion}</li>;
                    })}
                  </ul>
                </div>
                {/* Show raw Gemini response if available for this record */}
                {modalRecord.feedback?.geminiAnalysisText && (
                  <div className="mt-6">
                    <div className="font-semibold mb-2 text-purple-700">Raw Gemini Response:</div>
                    <div className="bg-gray-100 text-black rounded p-3 max-h-60 overflow-y-auto text-xs border border-purple-200 prose prose-sm prose-purple">
                      <ReactMarkdown>{modalRecord.feedback.geminiAnalysisText}</ReactMarkdown>
                    </div>
                  </div>
                )}
                <button
                  className="bg-blue-500 hover:bg-blue-600 text-white py-2 px-4 rounded-lg transition-colors mt-2"
                  onClick={downloadBreakdown}
                >
                  Download Breakdown
                </button>
              </div>
            </div>
          )}
          {showGeminiModal && geminiAnalysisText && (
            <div className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-50">
              <div className="bg-white rounded-lg p-6 max-w-lg w-full relative">
                <button className="absolute top-2 right-2 text-gray-500 hover:text-gray-700" onClick={() => setShowGeminiModal(false)}>&times;</button>
                <h2 className="text-xl font-semibold mb-4">Full Gemini Analysis</h2>
                <div className="whitespace-pre-wrap text-gray-900 max-h-96 overflow-y-auto mb-4">
                  {geminiAnalysisText}
                </div>
                <button
                  className="bg-purple-500 hover:bg-purple-600 text-white py-2 px-4 rounded-lg transition-colors mt-2"
                  onClick={downloadGeminiAnalysis}
                >
                  Download Analysis
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </ProtectedRoute>
  );
} 