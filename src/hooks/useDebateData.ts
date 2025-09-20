import { useState, useEffect } from 'react';
import { Users, Clock, Trophy, MessageSquare, Mic, MicOff, Play, Pause, Settings, BarChart3, Target, Award, Bot } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useActivity } from '../contexts/ActivityContext';
import { useDataUpdater } from './useDataUpdater';
import { supabase } from '../lib/supabase';

interface DebateRoom {
  id: number;
  topic: string;
  participants: number;
  maxParticipants: number;
  difficulty: string;
  timeLimit: number;
  status: string;
  category: string;
  isAI?: boolean;
}

interface UserStats {
  totalDebates: number;
  wins: number;
  winRate: number;
  averageScore: number;
  rank: string;
  points: number;
}

interface RecentDebate {
  id: number;
  topic: string;
  opponent: string;
  score: number;
  date: string;
  result: 'Win' | 'Loss';
}

interface AIDebateState {
  isActive: boolean;
  currentTurn: 'user' | 'ai';
  aiResponse: string;
  userArguments: string[];
  aiArguments: string[];
  debateTopic: string;
  timeRemaining: number;
}

interface CreateRoomParams {
  topic: string;
  is_public?: boolean;
  is_ai?: boolean;
  max_participants?: number;
}

export const useDebateData = () => {
  const [activeTab, setActiveTab] = useState('rooms');
  const [selectedRoom, setSelectedRoom] = useState<DebateRoom | null>(null);
  const [isInDebate, setIsInDebate] = useState(false);
  const [debateTime, setDebateTime] = useState(0);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [aiDebate, setAiDebate] = useState<AIDebateState>({
    isActive: false,
    currentTurn: 'user',
    aiResponse: '',
    userArguments: [],
    aiArguments: [],
    debateTopic: '',
    timeRemaining: 300 // 5 minutes
  });

  const { user } = useAuth();
  const { triggerRefresh } = useActivity();
  const { recordDebateSession } = useDataUpdater();
  const [debateRooms, setDebateRooms] = useState<any[]>([]);
  const [roomLoading, setRoomLoading] = useState(true);
  const [roomError, setRoomError] = useState<string | null>(null);

  const [userStats, setUserStats] = useState<UserStats>({
    totalDebates: 0,
    wins: 0,
    winRate: 0,
    averageScore: 0,
    rank: 'Unranked',
    points: 0
  });

  const [recentDebates, setRecentDebates] = useState<RecentDebate[]>([
    {
      id: 1,
      topic: 'Should social media be regulated?',
      opponent: 'Alex Johnson',
      score: 8.5,
      date: '2024-01-15',
      result: 'Win'
    },
    {
      id: 2,
      topic: 'The future of remote work',
      opponent: 'Sarah Chen',
      score: 7.8,
      date: '2024-01-12',
      result: 'Loss'
    },
    {
      id: 3,
      topic: 'Climate change responsibility',
      opponent: 'Mike Rodriguez',
      score: 9.1,
      date: '2024-01-10',
      result: 'Win'
    }
  ]);

  const [debateRecords, setDebateRecords] = useState<any[]>([]);
  const [debateLoading, setDebateLoading] = useState(true);
  const [debateError, setDebateError] = useState<string | null>(null);

  // Fetch public rooms from Supabase
  useEffect(() => {
    setRoomLoading(true);
    setRoomError(null);
    supabase
      .from('debate_rooms')
      .select('*')
      .eq('is_public', true)
      .order('created_at', { ascending: false })
      .then(({ data, error }) => {
        if (error) {
          setRoomError('Failed to load debate rooms.');
          setDebateRooms([]);
        } else {
          setDebateRooms(data || []);
        }
        setRoomLoading(false);
      });
  }, []);

  // Create a new debate room
  const createRoom = async ({ topic, is_public = true, is_ai = false, max_participants = 8 }: CreateRoomParams) => {
    if (!user) return;
    setRoomLoading(true);
    setRoomError(null);
    // Generate a unique 6-character code
    const code = Math.random().toString(36).substring(2, 8).toUpperCase();
    const { error } = await supabase.from('debate_rooms').insert([
      {
        code,
        topic,
        is_public,
        is_ai,
        created_by: user.id,
        participants: JSON.stringify([{ id: user.id, name: user.user_metadata?.full_name || user.email }]),
        max_participants,
        status: 'waiting',
      }
    ]);
    if (error) {
      setRoomError('Failed to create room.');
    } else {
      // Refetch rooms
      const { data } = await supabase
        .from('debate_rooms')
        .select('*')
        .eq('is_public', true)
        .order('created_at', { ascending: false });
      setDebateRooms(data || []);
    }
    setRoomLoading(false);
  };

  // Join a room by code
  const joinRoomByCode = async (code: string) => {
    if (!user) return { error: 'Not signed in' };
    setRoomLoading(true);
    setRoomError(null);
    const { data, error } = await supabase
      .from('debate_rooms')
      .select('*')
      .eq('code', code)
      .single();
    if (error || !data) {
      setRoomError('Room not found.');
      setRoomLoading(false);
      return { error: 'Room not found' };
    }
    // Add user to participants if not already present
    let participants: { id: string; name: string }[] = data.participants || [];
    if (typeof participants === 'string') participants = JSON.parse(participants);
    if (!participants.find((p: { id: string }) => p.id === user.id)) {
      participants.push({ id: user.id, name: user.user_metadata?.full_name || user.email });
      await supabase
        .from('debate_rooms')
        .update({ participants: JSON.stringify(participants) })
        .eq('id', data.id);
    }
    setRoomLoading(false);
    return { room: { ...data, participants } };
  };

  // Fetch debate records for the current user
  useEffect(() => {
    if (!user) {
      setDebateRecords([]);
      setUserStats({ totalDebates: 0, wins: 0, winRate: 0, averageScore: 0, rank: 'Unranked', points: 0 });
      setDebateLoading(false);
      return;
    }
    setDebateLoading(true);
    setDebateError(null);
    supabase
      .from('debate')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })
      .then(({ data, error }) => {
        if (error) {
          setDebateError('Failed to load debate records.');
          setDebateRecords([]);
          setUserStats({ totalDebates: 0, wins: 0, winRate: 0, averageScore: 0, rank: 'Unranked', points: 0 });
        } else {
          setDebateRecords(data || []);
          // Compute stats from data
          const totalDebates = data ? data.length : 0;
          const wins = data ? data.filter((d: any) => d.status === 'completed' && d.user_stats && d.user_stats.wins > 0).length : 0;
          const averageScore = data && data.length > 0 ? (data.reduce((sum: number, d: any) => sum + (d.user_stats?.average_score || 0), 0) / data.length).toFixed(1) : 0;
          const winRate = totalDebates > 0 ? Math.round((wins / totalDebates) * 100) : 0;
          // Simple rank/points logic
          let rank = 'Unranked';
          let points = wins * 10 + totalDebates * 2;
          if (points > 100) rank = 'Gold';
          else if (points > 50) rank = 'Silver';
          else if (points > 10) rank = 'Bronze';
          setUserStats({
            totalDebates,
            wins,
            winRate,
            averageScore: Number(averageScore),
            rank,
            points
          });
        }
        setDebateLoading(false);
      });
  }, [user]);

  // Create a new debate record
  const createDebateRecord = async (record: Omit<any, 'id' | 'created_at' | 'user_id'>) => {
    if (!user) return;
    setDebateLoading(true);
    setDebateError(null);
    const { error } = await supabase.from('debate').insert([
      { ...record, user_id: user.id }
    ]);
    if (error) {
      setDebateError('Failed to create debate record.');
    } else {
      // Refetch records
      const { data } = await supabase
        .from('debate')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });
      setDebateRecords(data || []);
      triggerRefresh();
    }
    setDebateLoading(false);
  };

  // Update a debate record
  const updateDebateRecord = async (id: string, updates: Partial<any>) => {
    if (!user) return;
    setDebateLoading(true);
    setDebateError(null);
    const { error } = await supabase
      .from('debate')
      .update(updates)
      .eq('id', id)
      .eq('user_id', user.id);
    if (error) {
      setDebateError('Failed to update debate record.');
    } else {
      // Refetch records
      const { data } = await supabase
        .from('debate')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });
      setDebateRecords(data || []);
      triggerRefresh();
    }
    setDebateLoading(false);
  };

  // Delete a debate record
  const deleteDebateRecord = async (id: string) => {
    if (!user) return;
    setDebateLoading(true);
    setDebateError(null);
    const { error } = await supabase
      .from('debate')
      .delete()
      .eq('id', id)
      .eq('user_id', user.id);
    if (error) {
      setDebateError('Failed to delete debate record.');
    } else {
      // Refetch records
      const { data } = await supabase
        .from('debate')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });
      setDebateRecords(data || []);
      triggerRefresh();
    }
    setDebateLoading(false);
  };

  const startAIDebate = (topic: string) => {
    setAiDebate({
      isActive: true,
      currentTurn: 'user',
      aiResponse: '',
      userArguments: [],
      aiArguments: [],
      debateTopic: topic,
      timeRemaining: 300
    });
    setIsInDebate(true);
  };

  const endAIDebate = async (result: 'win' | 'loss' | 'draw' = 'draw', score: number = 7.5) => {
    const duration = Math.round((300 - aiDebate.timeRemaining) / 60); // Convert to minutes
    
    // Record the debate session in the database
    await createDebateRecord({
      topic: aiDebate.debateTopic,
      is_ai: true,
      participants: 1,
      max_participants: 2,
      difficulty: 'Medium',
      time_limit: 5,
      status: 'completed',
      category: 'AI Debate',
      user_stats: {
        result: result,
        score: score,
        duration: duration,
        arguments_made: aiDebate.userArguments.length
      },
      ai_debate: {
        userArguments: aiDebate.userArguments,
        aiArguments: aiDebate.aiArguments,
        finalResult: result
      }
    });

    // Update overall user statistics
    await recordDebateSession({
      topic: aiDebate.debateTopic,
      duration: duration,
      result: result,
      score: score,
      opponent: 'AI Assistant',
      isAI: true
    });

    setAiDebate({
      isActive: false,
      currentTurn: 'user',
      aiResponse: '',
      userArguments: [],
      aiArguments: [],
      debateTopic: '',
      timeRemaining: 300
    });
    setIsInDebate(false);
  };

  const addUserArgument = (argument: string) => {
    setAiDebate(prev => ({
      ...prev,
      userArguments: [...prev.userArguments, argument],
      currentTurn: 'ai',
      aiResponse: 'I understand your point. Let me respond to that...'
    }));
  };

  const completeDebateWithResult = async (result: 'win' | 'loss' | 'draw', score: number) => {
    await endAIDebate(result, score);
  };

  return {
    activeTab,
    setActiveTab,
    selectedRoom,
    setSelectedRoom,
    isInDebate,
    setIsInDebate,
    debateTime,
    setDebateTime,
    isSpeaking,
    setIsSpeaking,
    debateRooms,
    setDebateRooms,
    roomLoading,
    roomError,
    createRoom,
    joinRoomByCode,
    userStats,
    setUserStats,
    recentDebates,
    setRecentDebates,
    aiDebate,
    setAiDebate,
    startAIDebate,
    endAIDebate,
    addUserArgument,
    completeDebateWithResult,
    debateRecords,
    debateLoading,
    debateError,
    createDebateRecord,
    updateDebateRecord,
    deleteDebateRecord
  };
}; 