import { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../lib/supabase';
import { Star, Target, Award, Clock } from 'lucide-react';
import { useActivity } from '../contexts/ActivityContext';

interface UserProfile {
  name: string;
  email: string;
  avatar: string;
  joinDate: string;
  level: string;
  points: number;
  rank: string;
  bio: string;
  preferences: {
    practiceTime: string;
    difficulty: string;
    topics: string[];
    language: string;
    timezone: string;
  };
}

interface Achievement {
  name: string;
  description: string;
  earned: string;
  icon: any;
}

interface ProfileStats {
  totalSessions: number;
  totalHours: number;
  averageScore: number;
  winRate: number;
  streak: number;
  rank: string;
}

interface Notifications {
  email: boolean;
  push: boolean;
  weekly: boolean;
  achievements: boolean;
  reminders: boolean;
}

export const useProfileData = () => {
  const { user } = useAuth();
  const { refreshKey } = useActivity();
  const [activeTab, setActiveTab] = useState('overview');
  const [isEditing, setIsEditing] = useState(false);
  const [notifications, setNotifications] = useState<Notifications>({
    email: true,
    push: false,
    weekly: true,
    achievements: true,
    reminders: false
  });
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [achievements, setAchievements] = useState<Achievement[]>([]);
  const [stats, setStats] = useState<ProfileStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!user) {
      setUserProfile(null);
      setAchievements([]);
      setStats(null);
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    supabase
      .from('profile')
      .select('*')
      .eq('user_id', user.id)
      .single()
      .then(({ data, error }) => {
        if (error || !data) {
          setError('Profile not found.');
          setUserProfile(null);
          setAchievements([]);
          setStats(null);
        } else {
          setUserProfile({
            name: data.name,
            email: data.email,
            avatar: data.avatar,
            joinDate: data.join_date,
            level: data.level,
            points: data.points,
            rank: data.rank,
            bio: data.bio,
            preferences: data.preferences,
          });
          setAchievements(data.achievements || []);

          // fetch live practice aggregates
          // fetch live practice aggregates
          (async () => {
            const { data: agg, error: aggErr } = await supabase
              .rpc('get_user_practice_stats', { uid: user.id })
              .single();
            if (!aggErr && agg) {
              const a:any = agg || {};
              const totalSessions = a.total_sessions || 0;
              const avg = Number(parseFloat(a.avg_score ?? 0).toFixed(1));
              const hours = Number(((a.total_minutes || 0) / 60).toFixed(1));
              setStats({
                totalSessions,
                totalHours: hours,
                averageScore: avg,
                winRate: 0,
                streak: 0,
                rank: data.rank,
              });
            } else {
              setStats({
                totalSessions: 0,
                totalHours: 0,
                averageScore: 0,
                winRate: 0,
                streak: 0,
                rank: data.rank,
              });
            }
          })();
        }
        setLoading(false);
      });
  }, [user, refreshKey]);

  return {
    activeTab,
    setActiveTab,
    isEditing,
    setIsEditing,
    notifications,
    setNotifications,
    userProfile,
    setUserProfile,
    achievements,
    setAchievements,
    stats,
    setStats,
    loading,
    error,
  };
}; 