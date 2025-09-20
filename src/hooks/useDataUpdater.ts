import { useAuth } from '../contexts/AuthContext';
import { useActivity } from '../contexts/ActivityContext';
import { supabase } from '../lib/supabase';

interface PracticeSession {
  mode: string;
  topic: string;
  duration: number; // in minutes
  score: number;
  audio_url?: string;
}

interface DebateSession {
  topic: string;
  duration: number; // in minutes
  result: 'win' | 'loss' | 'draw';
  score: number;
  opponent?: string;
  isAI: boolean;
}

export const useDataUpdater = () => {
  const { user } = useAuth();
  const { triggerRefresh } = useActivity();

  const updateUserStats = async (session: PracticeSession | DebateSession) => {
    if (!user) return;

    try {
      // Fetch current records
      const [dashboardRes, analyticsRes, profileRes] = await Promise.all([
        supabase.from('dashboard').select('*').eq('user_id', user.id).single(),
        supabase.from('analytics').select('*').eq('user_id', user.id).single(),
        supabase.from('profile').select('*').eq('user_id', user.id).single()
      ]);

      const dashboardRow = dashboardRes.data;
      const analyticsRow = analyticsRes.data;
      const profileRow = profileRes.data;

      const isDebate = 'result' in session;
      const now = new Date();

      // --- Update Dashboard ---
      if (dashboardRow) {
        const newTotalSpeeches = (dashboardRow.total_speeches || 0) + 1;
        const prevTotal = dashboardRow.total_speeches || 0;
        const prevAvg = parseFloat(dashboardRow.average_score || '0');
        const newAvg = ((prevAvg * prevTotal) + session.score) / newTotalSpeeches;
        const newPracticeHours = (dashboardRow.practice_hours || 0) + (session.duration / 60);
        const newDebateWins = isDebate && session.result === 'win' 
          ? (dashboardRow.debate_wins || 0) + 1 
          : (dashboardRow.debate_wins || 0);

        await supabase.from('dashboard').update({
          total_speeches: newTotalSpeeches,
          debate_wins: newDebateWins,
          average_score: parseFloat(newAvg.toFixed(2)),
          practice_hours: Math.round(newPracticeHours),
          weekly_progress: (dashboardRow.weekly_progress || 0) + 1,
          recent_activities: [
            {
              id: Date.now(),
              date: now.toISOString(),
              type: isDebate ? 'debate' : 'speech',
              score: session.score,
              title: session.topic,
              duration: `${session.duration} min`,
              result: isDebate ? session.result : undefined
            },
            ...(dashboardRow.recent_activities || []).slice(0, 4)
          ]
        }).eq('user_id', user.id);
      } else {
        // Create new dashboard record
        await supabase.from('dashboard').insert({
          user_id: user.id,
          total_speeches: 1,
          debate_wins: isDebate && session.result === 'win' ? 1 : 0,
          average_score: session.score,
          practice_hours: Math.round(session.duration / 60),
          weekly_goal: 5,
          weekly_progress: 1,
          recent_activities: [{
            id: Date.now(),
            date: now.toISOString(),
            type: isDebate ? 'debate' : 'speech',
            score: session.score,
            title: session.topic,
            duration: `${session.duration} min`,
            result: isDebate ? session.result : undefined
          }],
          quick_actions: [
            { icon: 'Mic', color: 'bg-blue-500/20', title: 'Start Practice', description: 'Begin a new speech session' },
            { icon: 'Users', color: 'bg-green-500/20', title: 'Join Debate', description: 'Find an active debate room' },
            { icon: 'BarChart3', color: 'bg-purple-500/20', title: 'View Analytics', description: 'Check your progress' }
          ]
        });
      }

      // --- Update Analytics ---
      if (analyticsRow) {
        const keyMetrics = analyticsRow.key_metrics || {};
        const newTotalSessions = (keyMetrics.total_sessions || 0) + 1;
        const prevAvg = parseFloat(keyMetrics.average_score || '0');
        const prevTotal = keyMetrics.total_sessions || 0;
        const newAvg = ((prevAvg * prevTotal) + session.score) / newTotalSessions;
        const newPracticeHours = (keyMetrics.practice_hours || 0) + (session.duration / 60);
        
        // Calculate win rate for debates
        let newWinRate = keyMetrics.win_rate || 0;
        if (isDebate) {
          const totalDebates = (keyMetrics.total_debates || 0) + 1;
          const totalWins = (keyMetrics.total_wins || 0) + (session.result === 'win' ? 1 : 0);
          newWinRate = totalDebates > 0 ? (totalWins / totalDebates) * 100 : 0;
        }

        await supabase.from('analytics').update({
          key_metrics: {
            ...keyMetrics,
            total_sessions: newTotalSessions,
            average_score: parseFloat(newAvg.toFixed(2)),
            practice_hours: Math.round(newPracticeHours),
            win_rate: Math.round(newWinRate),
            ...(isDebate && {
              total_debates: (keyMetrics.total_debates || 0) + 1,
              total_wins: (keyMetrics.total_wins || 0) + (session.result === 'win' ? 1 : 0)
            })
          },
          performance_data: {
            ...analyticsRow.performance_data,
            overall: parseFloat(newAvg.toFixed(2))
          }
        }).eq('user_id', user.id);
      } else {
        // Create new analytics record
        await supabase.from('analytics').insert({
          user_id: user.id,
          performance_data: { overall: session.score },
          weekly_progress: [],
          top_topics: [session.topic],
          achievements: [],
          performance_times: [],
          improvement_areas: [],
          key_metrics: {
            total_sessions: 1,
            average_score: session.score,
            practice_hours: Math.round(session.duration / 60),
            win_rate: isDebate && session.result === 'win' ? 100 : 0,
            ...(isDebate && {
              total_debates: 1,
              total_wins: session.result === 'win' ? 1 : 0
            })
          }
        });
      }

      // --- Update Profile ---
      if (profileRow) {
        const stats = profileRow.stats || {};
        const newTotalSessions = (stats.totalSessions || 0) + 1;
        const prevAvg = parseFloat(stats.averageScore || '0');
        const prevTotal = stats.totalSessions || 0;
        const newAvg = ((prevAvg * prevTotal) + session.score) / newTotalSessions;
        const newTotalHours = (stats.totalHours || 0) + (session.duration / 60);
        
        // Calculate win rate for profile
        let newWinRate = stats.winRate || 0;
        if (isDebate) {
          const totalDebates = (stats.totalDebates || 0) + 1;
          const totalWins = (stats.totalWins || 0) + (session.result === 'win' ? 1 : 0);
          newWinRate = totalDebates > 0 ? (totalWins / totalDebates) * 100 : 0;
        }

        // Update level based on total sessions
        let newLevel = profileRow.level || 'Beginner';
        let newRank = profileRow.rank || 'Bronze';
        let newPoints = (profileRow.points || 0) + Math.round(session.score);

        if (newTotalSessions >= 50) {
          newLevel = 'Expert';
          newRank = 'Gold';
        } else if (newTotalSessions >= 20) {
          newLevel = 'Intermediate';
          newRank = 'Silver';
        } else if (newTotalSessions >= 5) {
          newLevel = 'Beginner+';
          newRank = 'Bronze+';
        }

        await supabase.from('profile').update({
          level: newLevel,
          rank: newRank,
          points: newPoints,
          stats: {
            ...stats,
            totalSessions: newTotalSessions,
            averageScore: parseFloat(newAvg.toFixed(2)),
            totalHours: parseFloat(newTotalHours.toFixed(2)),
            winRate: Math.round(newWinRate),
            ...(isDebate && {
              totalDebates: (stats.totalDebates || 0) + 1,
              totalWins: (stats.totalWins || 0) + (session.result === 'win' ? 1 : 0)
            })
          }
        }).eq('user_id', user.id);
      }

      // Trigger refresh across all components
      triggerRefresh();

    } catch (error) {
      console.error('Failed to update user stats:', error);
    }
  };

  const recordPracticeSession = async (session: PracticeSession) => {
    await updateUserStats(session);
  };

  const recordDebateSession = async (session: DebateSession) => {
    await updateUserStats(session);
  };

  return {
    recordPracticeSession,
    recordDebateSession
  };
};