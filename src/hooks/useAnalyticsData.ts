import { useState, useEffect } from 'react';
import { 
  TrendingUp, 
  TrendingDown, 
  Target, 
  Award, 
  Clock, 
  BarChart3,
  Calendar,
  Activity,
  Star,
  Users,
  MessageSquare,
  Mic
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../lib/supabase';
import { useActivity } from '../contexts/ActivityContext';

// Types
interface PerformanceMetric {
  current: number;
  previous: number;
  change: string;
  trend: 'up' | 'down';
}

interface PerformanceData {
  overall: PerformanceMetric;
  clarity: PerformanceMetric;
  confidence: PerformanceMetric;
  structure: PerformanceMetric;
  delivery: PerformanceMetric;
}

interface WeeklyProgress {
  day: string;
  speeches: number;
  debates: number;
  score: number;
}

interface TopTopic {
  topic: string;
  count: number;
  avgScore: number;
}

interface Achievement {
  name: string;
  description: string;
  earned: string;
  icon: any;
}

interface PerformanceTime {
  timeSlot: string;
  averageScore: number;
}

interface ImprovementArea {
  area: string;
  change: string;
}

export const useAnalyticsData = () => {
  const { refreshKey } = useActivity();
  
  // Time range and metric selection
  const [timeRange, setTimeRange] = useState('month');
  const [selectedMetric, setSelectedMetric] = useState('overall');

  // Performance data - will be populated from database
  const [performanceData, setPerformanceData] = useState<PerformanceData>({
    overall: {
      current: 0,
      previous: 0,
      change: '0%',
      trend: 'up'
    },
    clarity: {
      current: 0,
      previous: 0,
      change: '0%',
      trend: 'up'
    },
    confidence: {
      current: 0,
      previous: 0,
      change: '0%',
      trend: 'up'
    },
    structure: {
      current: 0,
      previous: 0,
      change: '0%',
      trend: 'up'
    },
    delivery: {
      current: 0,
      previous: 0,
      change: '0%',
      trend: 'up'
    }
  });

  // Weekly progress - will be populated from database
  const [weeklyProgress, setWeeklyProgress] = useState<WeeklyProgress[]>([]);

  // Top topics - will be populated from database
  const [topTopics, setTopTopics] = useState<TopTopic[]>([]);

  // Achievements - will be populated from database
  const [achievements, setAchievements] = useState<Achievement[]>([]);

  // Performance times - will be populated from database
  const [performanceTimes, setPerformanceTimes] = useState<PerformanceTime[]>([]);

  // Improvement areas - will be populated from database
  const [improvementAreas, setImprovementAreas] = useState<ImprovementArea[]>([]);

  // Key metrics - will be populated from database
  const [keyMetrics, setKeyMetrics] = useState({
    totalSessions: 0,
    averageScore: 0,
    practiceHours: 0,
    winRate: 0
  });

  const { user } = useAuth();
  const [analyticsRecord, setAnalyticsRecord] = useState<any | null>(null);
  const [analyticsLoading, setAnalyticsLoading] = useState(true);
  const [analyticsError, setAnalyticsError] = useState<string | null>(null);

  // Fetch analytics record for the current user
  useEffect(() => {
    if (!user) {
      setAnalyticsRecord(null);
      setAnalyticsLoading(false);
      return;
    }
    setAnalyticsLoading(true);
    setAnalyticsError(null);
    supabase
      .from('analytics')
      .select('*')
      .eq('user_id', user.id)
      .single()
      .then(({ data, error }) => {
        if (error || !data) {
          setAnalyticsError('Analytics not found.');
          setAnalyticsRecord(null);
        } else {
          setAnalyticsRecord(data);
        }
        setAnalyticsLoading(false);
      });
  }, [user, refreshKey]);

  // Update analytics data when record changes
  useEffect(() => {
    if (analyticsRecord) {
      const fmt = (n: any) => Number(parseFloat(String(n)).toFixed(1));
      // Update key metrics
      if (analyticsRecord.key_metrics) {
        setKeyMetrics({
          totalSessions: analyticsRecord.key_metrics.total_sessions || 0,
          averageScore: fmt(analyticsRecord.key_metrics.average_score || 0),
          practiceHours: fmt(analyticsRecord.key_metrics.practice_hours || 0),
          winRate: fmt(analyticsRecord.key_metrics.win_rate || 0)
        });
      }

      // Update performance data from key metrics
      const overallScore = analyticsRecord.key_metrics?.average_score || 0;
      setPerformanceData({
        overall: {
          current: fmt(overallScore) || 0,
          previous: 0, // Could be calculated from historical data
          change: '0%',
          trend: 'up'
        },
        clarity: {
          current: fmt(parseFloat(overallScore) * 0.9) || 0, // Approximate
          previous: 0,
          change: '0%',
          trend: 'up'
        },
        confidence: {
          current: fmt(parseFloat(overallScore) * 0.95) || 0,
          previous: 0,
          change: '0%',
          trend: 'up'
        },
        structure: {
          current: fmt(parseFloat(overallScore) * 1.05) || 0,
          previous: 0,
          change: '0%',
          trend: 'up'
        },
        delivery: {
          current: fmt(parseFloat(overallScore) * 1.1) || 0,
          previous: 0,
          change: '0%',
          trend: 'up'
        }
      });

      // Update other arrays from database
      setWeeklyProgress(analyticsRecord.weekly_progress || []);
      setTopTopics(analyticsRecord.top_topics || []);
      setAchievements(analyticsRecord.achievements || []);
      setPerformanceTimes(analyticsRecord.performance_times || []);
      setImprovementAreas(analyticsRecord.improvement_areas || []);
    } else {
      // Reset to defaults when no record
      setKeyMetrics({
        totalSessions: 0,
        averageScore: 0,
        practiceHours: 0,
        winRate: 0
      });
      setPerformanceData({
        overall: { current: 0, previous: 0, change: '0%', trend: 'up' },
        clarity: { current: 0, previous: 0, change: '0%', trend: 'up' },
        confidence: { current: 0, previous: 0, change: '0%', trend: 'up' },
        structure: { current: 0, previous: 0, change: '0%', trend: 'up' },
        delivery: { current: 0, previous: 0, change: '0%', trend: 'up' }
      });
      setWeeklyProgress([]);
      setTopTopics([]);
      setAchievements([]);
      setPerformanceTimes([]);
      setImprovementAreas([]);
    }
  }, [analyticsRecord]);

  // Create analytics record
  const createAnalyticsRecord = async (record: Omit<any, 'id' | 'created_at' | 'user_id'>) => {
    if (!user) return;
    setAnalyticsLoading(true);
    setAnalyticsError(null);
    const { error } = await supabase.from('analytics').insert([
      { ...record, user_id: user.id }
    ]);
    if (error) {
      setAnalyticsError('Failed to create analytics record.');
    } else {
      const { data } = await supabase
        .from('analytics')
        .select('*')
        .eq('user_id', user.id)
        .single();
      setAnalyticsRecord(data || null);
    }
    setAnalyticsLoading(false);
  };

  // Update analytics record
  const updateAnalyticsRecord = async (updates: Partial<any>) => {
    if (!user || !analyticsRecord) return;
    setAnalyticsLoading(true);
    setAnalyticsError(null);
    const { error } = await supabase
      .from('analytics')
      .update(updates)
      .eq('id', analyticsRecord.id)
      .eq('user_id', user.id);
    if (error) {
      setAnalyticsError('Failed to update analytics record.');
    } else {
      const { data } = await supabase
        .from('analytics')
        .select('*')
        .eq('user_id', user.id)
        .single();
      setAnalyticsRecord(data || null);
    }
    setAnalyticsLoading(false);
  };

  // Delete analytics record
  const deleteAnalyticsRecord = async () => {
    if (!user || !analyticsRecord) return;
    setAnalyticsLoading(true);
    setAnalyticsError(null);
    const { error } = await supabase
      .from('analytics')
      .delete()
      .eq('id', analyticsRecord.id)
      .eq('user_id', user.id);
    if (error) {
      setAnalyticsError('Failed to delete analytics record.');
    } else {
      setAnalyticsRecord(null);
    }
    setAnalyticsLoading(false);
  };

  // Helper functions
  const getMetricData = () => performanceData[selectedMetric as keyof PerformanceData];

  const updatePerformanceData = (metric: keyof PerformanceData, data: Partial<PerformanceMetric>) => {
    setPerformanceData(prev => ({
      ...prev,
      [metric]: { ...prev[metric], ...data }
    }));
  };

  const addAchievement = (achievement: Omit<Achievement, 'earned'>) => {
    const newAchievement = {
      ...achievement,
      earned: 'Just now'
    };
    setAchievements(prev => [newAchievement, ...prev.slice(0, 3)]); // Keep only 4 most recent
  };

  const updateWeeklyProgress = (day: string, updates: Partial<WeeklyProgress>) => {
    setWeeklyProgress(prev => 
      prev.map(item => 
        item.day === day ? { ...item, ...updates } : item
      )
    );
  };

  return {
    // State
    timeRange,
    selectedMetric,
    performanceData,
    weeklyProgress,
    topTopics,
    achievements,
    performanceTimes,
    improvementAreas,
    keyMetrics,
    
    // Setters
    setTimeRange,
    setSelectedMetric,
    
    // Actions
    updatePerformanceData,
    addAchievement,
    updateWeeklyProgress,
    
    // Computed values
    getMetricData,
    
    // Helper functions
    getTrendIcon: (trend: 'up' | 'down') => trend === 'up' ? TrendingUp : TrendingDown,
    getTrendColor: (trend: 'up' | 'down') => trend === 'up' ? 'text-green-400' : 'text-red-400',
    
    // New analytics record state and actions
    analyticsRecord,
    analyticsLoading,
    analyticsError,
    createAnalyticsRecord,
    updateAnalyticsRecord,
    deleteAnalyticsRecord
  };
}; 