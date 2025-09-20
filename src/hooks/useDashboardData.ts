import { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../lib/supabase';
import { useActivity } from '../contexts/ActivityContext';
import { Mic, Users, BarChart3 } from 'lucide-react';

// Types
interface DashboardStats {
  totalSpeeches: number;
  debateWins: number;
  averageScore: number;
  practiceHours: number;
  weeklyGoal: number;
  weeklyProgress: number;
}

interface RecentActivity {
  id: number;
  type: 'speech' | 'debate';
  title: string;
  score?: number;
  result?: string;
  duration: string;
  date: string;
}

interface QuickAction {
  title: string;
  description: string;
  icon: any;
  color: string;
  href: string;
}

export const useDashboardData = () => {
  const { refreshKey } = useActivity();
  
  // Dashboard Stats - will be populated from database
  const [stats, setStats] = useState<DashboardStats>({
    totalSpeeches: 0,
    debateWins: 0,
    averageScore: 0,
    practiceHours: 0,
    weeklyGoal: 5,
    weeklyProgress: 0
  });

  // Recent Activities - will be populated from database
  const [recentActivities, setRecentActivities] = useState<RecentActivity[]>([]);

  // Quick Actions - will be populated from database
  const [quickActions, setQuickActions] = useState<QuickAction[]>([]);

  // helper to ensure href and known icons
  const normaliseActions = (actions: any[]): QuickAction[] =>
    (actions || []).map((a) => ({
      ...a,
      href:
        typeof a?.href === 'string' && a.href.startsWith('/')
          ? a.href
          : a.title?.toLowerCase().includes('practice')
          ? '/practice'
          : a.title?.toLowerCase().includes('debate')
          ? '/debate'
          : a.title?.toLowerCase().includes('analytic')
          ? '/analytics'
          : '/',
      icon: a.icon || 'Mic',
    }));

  const { user } = useAuth();
  const [dashboardRecord, setDashboardRecord] = useState<any | null>(null);
  const [dashboardLoading, setDashboardLoading] = useState(true);
  const [dashboardError, setDashboardError] = useState<string | null>(null);

  // Fetch dashboard record for the current user
  useEffect(() => {
    if (!user) {
      setDashboardRecord(null);
      setDashboardLoading(false);
      return;
    }
    setDashboardLoading(true);
    setDashboardError(null);
    supabase
      .from('dashboard')
      .select('*')
      .eq('user_id', user.id)
      .single()
      .then(({ data, error }) => {
        if (error || !data) {
          setDashboardError('Dashboard not found.');
          setDashboardRecord(null);
        } else {
          setDashboardRecord(data);
        }
        setDashboardLoading(false);
      });
  }, [user, refreshKey]);

  // Update stats and activities when dashboard record changes
  useEffect(() => {
    if (dashboardRecord) {
      setStats({
        totalSpeeches: dashboardRecord.total_speeches || 0,
        debateWins: dashboardRecord.debate_wins || 0,
        averageScore: parseFloat(dashboardRecord.average_score || '0'),
        practiceHours: dashboardRecord.practice_hours || 0,
        weeklyGoal: dashboardRecord.weekly_goal || 5,
        weeklyProgress: dashboardRecord.weekly_progress || 0
      });
      setRecentActivities(dashboardRecord.recent_activities || []);
      if (dashboardRecord.quick_actions) {
        setQuickActions(normaliseActions(dashboardRecord.quick_actions));
      }
    } else {
      // Reset to defaults when no record
      setStats({
        totalSpeeches: 0,
        debateWins: 0,
        averageScore: 0,
        practiceHours: 0,
        weeklyGoal: 5,
        weeklyProgress: 0
      });
      setRecentActivities([]);
      setQuickActions(normaliseActions([]));
    }
  }, [dashboardRecord]);

  // Create dashboard record
  const createDashboardRecord = async (record: Omit<any, 'id' | 'created_at' | 'user_id'>) => {
    if (!user) return;
    setDashboardLoading(true);
    setDashboardError(null);
    const { error } = await supabase.from('dashboard').insert([
      { ...record, user_id: user.id }
    ]);
    if (error) {
      setDashboardError('Failed to create dashboard record.');
    } else {
      const { data } = await supabase
        .from('dashboard')
        .select('*')
        .eq('user_id', user.id)
        .single();
      setDashboardRecord(data || null);
    }
    setDashboardLoading(false);
  };

  // Update dashboard record
  const updateDashboardRecord = async (updates: Partial<any>) => {
    if (!user || !dashboardRecord) return;
    setDashboardLoading(true);
    setDashboardError(null);
    const { error } = await supabase
      .from('dashboard')
      .update(updates)
      .eq('id', dashboardRecord.id)
      .eq('user_id', user.id);
    if (error) {
      setDashboardError('Failed to update dashboard record.');
    } else {
      const { data } = await supabase
        .from('dashboard')
        .select('*')
        .eq('user_id', user.id)
        .single();
      setDashboardRecord(data || null);
    }
    setDashboardLoading(false);
  };

  // Delete dashboard record
  const deleteDashboardRecord = async () => {
    if (!user || !dashboardRecord) return;
    setDashboardLoading(true);
    setDashboardError(null);
    const { error } = await supabase
      .from('dashboard')
      .delete()
      .eq('id', dashboardRecord.id)
      .eq('user_id', user.id);
    if (error) {
      setDashboardError('Failed to delete dashboard record.');
    } else {
      setDashboardRecord(null);
    }
    setDashboardLoading(false);
  };

  // Update functions
  const updateStats = (newStats: Partial<DashboardStats>) => {
    setStats(prev => ({ ...prev, ...newStats }));
  };

  // ---- derive average score directly from practice table ----
  useEffect(() => {
    if (!user) return;
    async function refreshAvg() {
      const { data, error } = await supabase
        .rpc('get_user_avg_score', { uid: user!.id });
      if (!error && data !== null) {
        setStats(prev => ({ ...prev, averageScore: parseFloat(data.toFixed(1)) }));
      }
    }
    refreshAvg();
  }, [user, refreshKey]);

  // Update weekly goal
  const updateWeeklyGoal = async (newGoal: number) => {
    if (!user || !dashboardRecord) return;
    
    try {
      const { error } = await supabase
        .from('dashboard')
        .update({ weekly_goal: newGoal })
        .eq('user_id', user.id);
        
      if (!error) {
        setStats(prev => ({ ...prev, weeklyGoal: newGoal }));
        // Refetch the record to ensure consistency
        const { data } = await supabase
          .from('dashboard')
          .select('*')
          .eq('user_id', user.id)
          .single();
        if (data) setDashboardRecord(data);
      }
    } catch (error) {
      console.error('Failed to update weekly goal:', error);
    }
  };

  const addActivity = (activity: Omit<RecentActivity, 'id'>) => {
    const newActivity = {
      ...activity,
      id: Date.now()
    };
    setRecentActivities(prev => [newActivity, ...prev.slice(0, 4)]); // Keep only 5 most recent
  };

  const updateWeeklyProgress = (progress: number) => {
    setStats(prev => ({ ...prev, weeklyProgress: progress }));
  };

  // Simulate real-time updates (for demo purposes)
  useEffect(() => {
    const interval = setInterval(() => {
      // Simulate occasional activity updates
      if (Math.random() > 0.95) {
        updateWeeklyProgress(stats.weeklyProgress + 1);
      }
    }, 60000); // Check every minute

    return () => clearInterval(interval);
  }, [stats.weeklyProgress]);

  return {
    // Data
    stats,
    recentActivities,
    quickActions,
    
    // Actions
    updateStats,
    addActivity,
    updateWeeklyProgress,
    updateWeeklyGoal,
    
    // Computed values
    weeklyProgressPercentage: Math.min(100, Math.round((stats.weeklyProgress / stats.weeklyGoal) * 100)),
    // New dashboard record state and actions
    dashboardRecord,
    dashboardLoading,
    dashboardError,
    createDashboardRecord,
    updateDashboardRecord,
    deleteDashboardRecord
  };
}; 