-- Update existing user initialization and add missing records
-- This migration ensures all users have dashboard and analytics records

-- Update the handle_new_user function to include all tables
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger AS $$
BEGIN
  -- Create profile record (if not exists)
  INSERT INTO public.profile (user_id, name, email, join_date, level, points, rank, bio, preferences, achievements, stats, notifications)
  VALUES (
    new.id,
    COALESCE(new.raw_user_meta_data->>'full_name', new.email),
    new.email,
    to_char(new.created_at, 'Month YYYY'),
    'Beginner',
    0,
    'Bronze',
    'Welcome to ForensIQ! Start your journey to becoming a confident speaker.',
    '{"practiceTime": "20 minutes", "difficulty": "Beginner", "topics": ["Technology", "Politics", "Environment"], "language": "English", "timezone": "UTC"}',
    '[]',
    '{"totalSessions": 0, "totalHours": 0, "averageScore": 0, "winRate": 0, "streak": 0, "rank": "New", "totalDebates": 0, "totalWins": 0}',
    '{"email": true, "push": false, "weekly": true, "achievements": true, "reminders": false}'
  ) ON CONFLICT (user_id) DO NOTHING;
  
  -- Create dashboard record
  INSERT INTO public.dashboard (user_id, total_speeches, debate_wins, average_score, practice_hours, weekly_goal, weekly_progress, recent_activities, quick_actions)
  VALUES (
    new.id,
    0,
    0,
    0,
    0,
    5,
    0,
    '[]'::jsonb,
    '[
      {"icon": "Mic", "color": "bg-blue-500/20", "title": "Start Practice", "description": "Begin a new speech session", "href": "/practice"},
      {"icon": "Users", "color": "bg-green-500/20", "title": "Join Debate", "description": "Find an active debate room", "href": "/debate"},
      {"icon": "BarChart3", "color": "bg-purple-500/20", "title": "View Analytics", "description": "Check your progress", "href": "/analytics"}
    ]'::jsonb
  ) ON CONFLICT (user_id) DO NOTHING;
  
  -- Create analytics record
  INSERT INTO public.analytics (user_id, performance_data, weekly_progress, top_topics, achievements, performance_times, improvement_areas, key_metrics)
  VALUES (
    new.id,
    '{"overall": 0}'::jsonb,
    '[]'::jsonb,
    '[]'::jsonb,
    '[]'::jsonb,
    '[]'::jsonb,
    '[]'::jsonb,
    '{"total_sessions": 0, "average_score": 0, "practice_hours": 0, "win_rate": 0, "total_debates": 0, "total_wins": 0}'::jsonb
  ) ON CONFLICT (user_id) DO NOTHING;
  
  RETURN new;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Ensure existing users have dashboard and analytics records
INSERT INTO public.dashboard (user_id, total_speeches, debate_wins, average_score, practice_hours, weekly_goal, weekly_progress, recent_activities, quick_actions)
SELECT 
  u.id,
  0,
  0,
  0,
  0,
  5,
  0,
  '[]'::jsonb,
  '[
    {"icon": "Mic", "color": "bg-blue-500/20", "title": "Start Practice", "description": "Begin a new speech session"},
    {"icon": "Users", "color": "bg-green-500/20", "title": "Join Debate", "description": "Find an active debate room"},
    {"icon": "BarChart3", "color": "bg-purple-500/20", "title": "View Analytics", "description": "Check your progress"}
  ]'::jsonb
FROM auth.users u
WHERE NOT EXISTS (SELECT 1 FROM public.dashboard d WHERE d.user_id = u.id);

INSERT INTO public.analytics (user_id, performance_data, weekly_progress, top_topics, achievements, performance_times, improvement_areas, key_metrics)
SELECT 
  u.id,
  '{"overall": 0}'::jsonb,
  '[]'::jsonb,
  '[]'::jsonb,
  '[]'::jsonb,
  '[]'::jsonb,
  '[]'::jsonb,
  '{"total_sessions": 0, "average_score": 0, "practice_hours": 0, "win_rate": 0, "total_debates": 0, "total_wins": 0}'::jsonb
FROM auth.users u
WHERE NOT EXISTS (SELECT 1 FROM public.analytics a WHERE a.user_id = u.id);

-- Update existing profile stats to include debate tracking
UPDATE public.profile 
SET stats = stats || '{"totalDebates": 0, "totalWins": 0}'::jsonb
WHERE stats IS NOT NULL AND NOT (stats ? 'totalDebates');