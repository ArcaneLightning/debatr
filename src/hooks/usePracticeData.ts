import { useState, useRef, useEffect, useMemo } from 'react';
import { Mic, MicOff, Play, Pause, RotateCcw, Download, Volume2, Scale, Users, MessageSquare, Gavel, Upload, X } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../lib/supabase';
import { useActivity } from '../contexts/ActivityContext';

interface PracticeMode {
  id: string;
  name: string;
  duration: number;
  icon: any;
}

interface Feedback {
  overallScore: number;
  categories: {
    clarity?: number;
    confidence?: number;
    structure?: number;
    delivery?: number;
    grammar?: number;
    vocabulary?: number;
    content?: number;
    argument_evidence?: number;
    rhetoric_language?: number;
    emotional_appeal?: number;
    credibility?: number;
    rebuttal_interaction?: number;
    demeanor?: number;
    overall_effectiveness?: number;
    persuasiveness?: number;
  };
  suggestions: (string | { suggestion: string })[];
  transcript: string;
  audioUrl?: string;
  transcriptionUrl?: string;
  geminiAnalysisText?: string;
  speechAnalysis?: any;
}

export const getAzureSpeechFeedback = async (audioUrl: string, userId: string, referenceText?: string) => {
  try {
    // Azure struggles with URLs containing codec/query params → strip them
    const clean = audioUrl.replace(/;codecs=[^?]+/, '').split('?')[0];

    const response = await fetch('/api/azure-speech-feedback', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ audioUrl: clean, userId, referenceText }),
    });
    const data = await response.json();
    if (data.error) throw new Error(data.error);
    return data;
  } catch (err) {
    return { error: (err as Error).message };
  }
};

export const usePracticeData = () => {
  const [isRecording, setIsRecording] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentMode, setCurrentMode] = useState('lincoln-douglas');
  const [practiceTime, setPracticeTime] = useState(0);
  const [feedback, setFeedback] = useState<Feedback | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [uploadedAudio, setUploadedAudio] = useState<File | null>(null);
  const [customTopic, setCustomTopic] = useState('');
  const [showCustomTopicInput, setShowCustomTopicInput] = useState(false);
  const [uploadSuccessUrl, setUploadSuccessUrl] = useState<string | null>(null);
  const [uploadedDuration, setUploadedDuration] = useState<number | null>(null);


  const [uploadError, setUploadError] = useState<string | null>(null);
  const [geminiAnalysisText, setGeminiAnalysisText] = useState<string | null>(null);

  // LD-specific fields
  const [ldSide, setLdSide] = useState<'affirmative' | 'negative'>('affirmative');
  const [ldValue, setLdValue] = useState('');
  const [ldCriterion, setLdCriterion] = useState('');
  const [ldCaseStructure, setLdCaseStructure] = useState('');
  const [ldRoundType, setLdRoundType] = useState('');
  const [ldOpponentCase, setLdOpponentCase] = useState('');
  const [ldJudgeParadigm, setLdJudgeParadigm] = useState('');

  // PF-specific fields
  const [pfSide, setPfSide] = useState<'pro' | 'con'>('pro');
  const [pfSpeechType, setPfSpeechType] = useState('');
  const [pfRoundFlow, setPfRoundFlow] = useState('');
  const [pfResolutionVersion, setPfResolutionVersion] = useState('');
  const [pfJudgeType, setPfJudgeType] = useState('');
  const [pfPartnerRoles, setPfPartnerRoles] = useState('');

  const audioRef = useRef(null);
  const timerRef = useRef<any>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const practiceModes: PracticeMode[] = [
    { id: 'lincoln-douglas', name: 'Lincoln Douglas Debate', duration: 6, icon: Scale },
    { id: 'public-forum', name: 'Public Forum Debate', duration: 4, icon: Users },
    { id: 'general-speech', name: 'General Speech', duration: 5, icon: Mic },
    { id: 'general-debate', name: 'General Debate', duration: 8, icon: Gavel }
  ];

  const [selectedTopic, setSelectedTopic] = useState('');

  // Auth and Supabase integration
  const { user } = useAuth();
  const [practiceRecords, setPracticeRecords] = useState<any[]>([]);

  // total hours practiced across all sessions (derived)
  const totalHours = useMemo(() => {
    const mins = practiceRecords.reduce((s,r)=> s + (r.practice_time || 3), 0);
    return Number((mins/60).toFixed(1));
  }, [practiceRecords]);
  const [practiceLoading, setPracticeLoading] = useState(true);
  const [practiceError, setPracticeError] = useState<string | null>(null);
  const { triggerRefresh } = useActivity();

  // Fetch practice records for the current user
  useEffect(() => {
    if (!user) {
      setPracticeRecords([]);
      setPracticeLoading(false);
      return;
    }
    setPracticeLoading(true);
    setPracticeError(null);
    supabase
      .from('practice')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })
      .then(({ data, error }) => {
        if (error) {
          setPracticeError('Failed to load practice records.');
          setPracticeRecords([]);
        } else {
          setPracticeRecords(data || []);
        }
        setPracticeLoading(false);
      });
  }, [user]);

  // Create a new practice record
  const createPracticeRecord = async (record: Omit<any, 'id' | 'created_at' | 'user_id'>) => {
    if (!user) {
      console.log('[createPracticeRecord] No user found, aborting.');
      return;
    }
    console.log('[createPracticeRecord] Called with record:', record, 'user_id:', user.id);
    setPracticeLoading(true);
    setPracticeError(null);
    try {
      console.log('[createPracticeRecord] Inserting into Supabase...');
      const response = await supabase.from('practice').insert([
        { ...record, user_id: user.id }
      ]);
      console.log('[createPracticeRecord] Supabase insert response:', response);
      const { error } = response;
      if (error) {
        console.error('[createPracticeRecord] Supabase insert error:', error, JSON.stringify(error));
        setPracticeError('Failed to create practice record.');
      } else {
        console.log('[createPracticeRecord] Insert successful, refetching records...');
        const { data, error: fetchError } = await supabase
          .from('practice')
          .select('*')
          .eq('user_id', user.id)
          .order('created_at', { ascending: false });
        if (fetchError) {
          console.error('[createPracticeRecord] Refetch error:', fetchError);
        }
        setPracticeRecords(data || []);
        console.log('[createPracticeRecord] Refetch complete. Records:', data);
        triggerRefresh();
      }
    } catch (err) {
      console.error('[createPracticeRecord] Exception:', err);
      setPracticeError('Failed to create practice record (exception).');
    }
    setPracticeLoading(false);
  };

  // Update a practice record
  const updatePracticeRecord = async (id: string, updates: Partial<any>) => {
    if (!user) return;
    setPracticeLoading(true);
    setPracticeError(null);
    const { error } = await supabase
      .from('practice')
      .update(updates)
      .eq('id', id)
      .eq('user_id', user.id);
    if (error) {
      setPracticeError('Failed to update practice record.');
    } else {
      // Refetch records
      const { data } = await supabase
        .from('practice')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });
      setPracticeRecords(data || []);
    }
    setPracticeLoading(false);
  };

  // Delete a practice record
  const deletePracticeRecord = async (id: string) => {
    if (!user) return;
    setPracticeLoading(true);
    setPracticeError(null);
    const { error } = await supabase
      .from('practice')
      .delete()
      .eq('id', id)
      .eq('user_id', user.id);
    if (error) {
      setPracticeError('Failed to delete practice record.');
    } else {
      // Refetch records
      const { data } = await supabase
        .from('practice')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });
      setPracticeRecords(data || []);
    }
    setPracticeLoading(false);
  };

  // Robust duration extraction to avoid Infinity/NaN across browsers
  async function getAudioDurationFromFile(file: File): Promise<number> {
    // Try Web Audio API first
    try {
      const arrayBuffer = await file.arrayBuffer();
      const Ctx: typeof AudioContext = (window as any).AudioContext || (window as any).webkitAudioContext;
      if (Ctx) {
        const ctx = new Ctx();
        const decoded = await ctx.decodeAudioData(arrayBuffer.slice(0));
        const duration = decoded.duration;
        ctx.close?.();
        if (Number.isFinite(duration) && !Number.isNaN(duration)) return duration;
      }
    } catch {
      // fall through to HTMLAudioElement method
    }

    // Fallback: HTMLAudioElement with seek trick
    return await new Promise<number>((resolve) => {
      const audioEl = document.createElement('audio');
      audioEl.preload = 'metadata';
      audioEl.src = URL.createObjectURL(file);
      const cleanup = () => { try { URL.revokeObjectURL(audioEl.src); } catch {} };
      audioEl.onloadedmetadata = () => {
        if (Number.isFinite(audioEl.duration) && !Number.isNaN(audioEl.duration)) {
          const d = audioEl.duration;
          cleanup();
          resolve(d);
        } else {
          audioEl.currentTime = Number.MAX_SAFE_INTEGER; // force calculation
        }
      };
      audioEl.ontimeupdate = () => {
        audioEl.ontimeupdate = null;
        const d = audioEl.duration;
        cleanup();
        resolve(Number.isFinite(d) && !Number.isNaN(d) ? d : 0);
      };
      audioEl.onerror = () => { cleanup(); resolve(0); };
    });
  }

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      if (file.type !== 'audio/mp3' && file.type !== 'audio/mpeg') {
        setUploadError('Please upload an MP3 file for best compatibility.');
        return;
      }
      setUploadError(null);
      setUploadedAudio(file);
      // get duration (robust)
      const dur = await getAudioDurationFromFile(file);
      setUploadedDuration(Number.isFinite(dur) && !Number.isNaN(dur) ? dur : 0);
      // Reset recording state when uploading file
      setIsRecording(false);
      clearInterval(timerRef.current);
    }
  };

  const removeUploadedAudio = () => {
    setUploadedAudio(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const getCurrentTopic = () => {
    return customTopic.trim() || 'No topic specified';
  };

  const [mediaRecorder, setMediaRecorder] = useState<MediaRecorder | null>(null);
  const recordingChunksRef = useRef<Blob[]>([]);
  const [recordedAudio, setRecordedAudio] = useState<Blob | null>(null);
  const [selectedMimeType, setSelectedMimeType] = useState('');

  useEffect(() => {
    if (typeof window !== 'undefined' && typeof MediaRecorder !== 'undefined') {
      if (MediaRecorder.isTypeSupported('audio/webm;codecs=opus')) {
        setSelectedMimeType('audio/webm;codecs=opus');
      } else if (MediaRecorder.isTypeSupported('audio/webm')) {
        setSelectedMimeType('audio/webm');
      } else if (MediaRecorder.isTypeSupported('audio/mp4')) {
        setSelectedMimeType('audio/mp4');
      } else if (MediaRecorder.isTypeSupported('audio/wav')) {
        setSelectedMimeType('audio/wav');
      }
    }
  }, []);

  // Start recording with MediaRecorder
  const startRecording = async () => {
    setIsRecording(true);
    setPracticeTime(0);
    setRecordedAudio(null);
    recordingChunksRef.current = [];
    // Start timer
    timerRef.current = setInterval(() => {
      setPracticeTime(prev => prev + 1);
    }, 1000);
    // Request mic access and start MediaRecorder
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = selectedMimeType
        ? new MediaRecorder(stream, { mimeType: selectedMimeType })
        : new MediaRecorder(stream);
      setMediaRecorder(recorder);
      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) {
          recordingChunksRef.current.push(e.data);
        }
      };
      recorder.onstop = () => {
        const audioBlob = new Blob(recordingChunksRef.current, { type: selectedMimeType || 'audio/webm' });
        setRecordedAudio(audioBlob);
        recordingChunksRef.current = [];
        // Stop all tracks
        stream.getTracks().forEach((track) => track.stop());
      };
      recorder.start();
    } catch {
      setIsRecording(false);
      clearInterval(timerRef.current);
      alert('Could not access microphone.');
    }
  };

  // Stop recording
  const stopRecording = () => {
    setIsRecording(false);
    clearInterval(timerRef.current);
    if (mediaRecorder && mediaRecorder.state !== 'inactive') {
      mediaRecorder.stop();
    }
    setMediaRecorder(null);
  };

  // Play recorded audio
  const playRecordedAudio = () => {
    if (recordedAudio && audioRef.current) {
      const url = URL.createObjectURL(recordedAudio);
      (audioRef.current as HTMLAudioElement).src = url;
      (audioRef.current as HTMLAudioElement).play();
    }
  };

  // Upload audio to Supabase Storage
  async function uploadAudioToSupabase(audioBlob: Blob, userId: string) {
    // Determine correct extension and content type based on blob type
    let extension = 'webm';
    let contentType = 'audio/webm';
    
    if (audioBlob.type.includes('mp4') || audioBlob.type.includes('m4a')) {
      extension = 'm4a';
      contentType = 'audio/mp4';
    } else if (audioBlob.type.includes('wav')) {
      extension = 'wav';
      contentType = 'audio/wav';
    } else if (audioBlob.type.includes('mp3') || audioBlob.type.includes('mpeg')) {
      extension = 'mp3';
      contentType = 'audio/mpeg';
    } else if (audioBlob.type.includes('webm') || audioBlob.type.includes('opus')) {
      extension = 'webm';
      contentType = 'audio/webm;codecs=opus';
    }
    
    const fileName = `${userId}-${Date.now()}.${extension}`;
    const { data, error } = await supabase.storage
      .from('user-audio')
      .upload(fileName, audioBlob, {
        cacheControl: '3600',
        upsert: false,
        contentType: contentType,
      });
    if (error) throw error;
    if (!data || !data.path) throw new Error('Upload did not return a file path');
    // Use the returned path for the public URL
    const { data: publicUrlData } = supabase.storage
      .from('user-audio')
      .getPublicUrl(data.path);
    const publicUrl = publicUrlData.publicUrl;
    if (!publicUrl) throw new Error('Failed to get public URL for uploaded audio');
    // Remove codec suffix if present
    const cleanUrl = publicUrl.replace(/;codecs=[^?]+/, '');
    return cleanUrl;
  }

  const analyzeAudio = async (audioBlob: Blob, userId: string, topic?: string) => {
    setIsAnalyzing(true);
    setUploadSuccessUrl(null);
    try {
      // 1. Upload audio to Supabase Storage
      const audioUrl = await uploadAudioToSupabase(audioBlob, userId);
      setUploadSuccessUrl(audioUrl);

      // 2. Call the transcription API
      const context = currentMode === 'lincoln-douglas' ? {
        side: ldSide,
        value: ldValue,
        criterion: ldCriterion,
        caseStructure: ldCaseStructure,
        roundType: ldRoundType,
        opponentCase: ldOpponentCase,
        judgeParadigm: ldJudgeParadigm
      } : currentMode === 'public-forum' ? {
        side: pfSide,
        speechType: pfSpeechType,
        roundFlow: pfRoundFlow,
        resolutionVersion: pfResolutionVersion,
        judgeType: pfJudgeType,
        partnerRoles: pfPartnerRoles
      } : undefined;

      const response = await fetch('/api/transcribe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ audioUrl, userId, topic, type: currentMode, context }),
      });
      const data = await response.json();
      if (data.error) {
        alert('Transcription failed: ' + data.error);
        setIsAnalyzing(false);
        return null;
      }
      // Store the full Gemini analysis text if present
      if (data.geminiAnalysisText) {
        setGeminiAnalysisText(data.geminiAnalysisText);
      } else if (data.geminiFeedback && typeof data.geminiFeedback.raw === 'string') {
        // Fallback: if raw text is present in geminiFeedback
        setGeminiAnalysisText(data.geminiFeedback.raw);
      } else {
        setGeminiAnalysisText(null);
      }
      // Use Gemini feedback if available
      let feedbackObj;
      if (data.geminiFeedback && !data.geminiFeedback.error) {
        feedbackObj = {
          overallScore: Math.round((
            (data.geminiFeedback.argument_evidence ?? 0) +
            (data.geminiFeedback.rhetoric_language ?? 0) +
            (data.geminiFeedback.emotional_appeal ?? 0) +
            (data.geminiFeedback.credibility ?? 0) +
            (data.geminiFeedback.structure ?? 0)
          ) / 5),
          categories: {
            argument_evidence: data.geminiFeedback.argument_evidence ?? 0,
            rhetoric_language: data.geminiFeedback.rhetoric_language ?? 0,
            emotional_appeal: data.geminiFeedback.emotional_appeal ?? 0,
            credibility: data.geminiFeedback.credibility ?? 0,
            structure: data.geminiFeedback.structure ?? 0,
            rebuttal_interaction: data.geminiFeedback.rebuttal_interaction ?? 0,
            demeanor: data.geminiFeedback.demeanor ?? 0,
            overall_effectiveness: data.geminiFeedback.overall_effectiveness ?? 0,
            persuasiveness: data.geminiFeedback.persuasiveness ?? 0,
          },
          suggestions: data.geminiFeedback.suggestions || [],
          transcript: data.transcription.text || 'Transcription available in the file below.',
          audioUrl: data.audioUrl,
          transcriptionUrl: data.transcriptionUrl,
          geminiAnalysisText: data.geminiAnalysisText || (data.geminiFeedback && typeof data.geminiFeedback.raw === 'string' ? data.geminiFeedback.raw : null),
          speechAnalysis: data.analysis || null,
        };
      } else {
        feedbackObj = {
          overallScore: 8, // Placeholder
          categories: {
            clarity: 8,
            confidence: 7,
            structure: 8,
            delivery: 9,
          },
          suggestions: [
            'Try to speak more slowly and clearly.',
            'Practice your intonation to sound more natural.',
            'Work on your pronunciation of certain words.',
          ],
          transcript: data.transcription.text || 'Transcription available in the file below.',
          audioUrl: data.audioUrl,
          transcriptionUrl: data.transcriptionUrl,
          geminiAnalysisText: data.geminiAnalysisText || (data.geminiFeedback && typeof data.geminiFeedback.raw === 'string' ? data.geminiFeedback.raw : null),
          speechAnalysis: data.analysis || null,
        };
      }
      setFeedback(feedbackObj);
      setIsAnalyzing(false);
      return feedbackObj;
    } catch (err) {
      alert('Upload or analysis failed: ' + ((err as Error).message || err));
      setIsAnalyzing(false);
      return null;
    }
  };

  return {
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
    uploadedDuration,
    totalHours,
    isAnalyzing,
    setIsAnalyzing,
    audioRef,
    timerRef,
    practiceModes,
    selectedTopic,
    setSelectedTopic,
    uploadedAudio,
    setUploadedAudio,
    customTopic,
    setCustomTopic,
    showCustomTopicInput,
    setShowCustomTopicInput,
    fileInputRef,
    handleFileUpload,
    removeUploadedAudio,
    getCurrentTopic,
    // New practice records state and actions
    practiceRecords,
    practiceLoading,
    practiceError,
    createPracticeRecord,
    updatePracticeRecord,
    deletePracticeRecord,
    // New for recording
    startRecording,
    stopRecording,
    playRecordedAudio,
    recordedAudio,
    setRecordedAudio,
    mimeType: selectedMimeType,
    uploadAudioToSupabase,
    analyzeAudio,
    uploadSuccessUrl,
    uploadError,
    setUploadError,
    geminiAnalysisText,
    setGeminiAnalysisText,
    // LD-specific fields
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
    // PF-specific fields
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
  };
}; 