-- Ensure all existing users have proper dashboard and analytics records

-- Insert missing dashboard records for existing users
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
    {"icon": "Mic", "color": "bg-blue-500/20", "title": "Start Practice", "description": "Begin a new speech session", "href": "/practice"},
    {"icon": "Users", "color": "bg-green-500/20", "title": "Join Debate", "description": "Find an active debate room", "href": "/debate"},
    {"icon": "BarChart3", "color": "bg-purple-500/20", "title": "View Analytics", "description": "Check your progress", "href": "/analytics"}
  ]'::jsonb
FROM auth.users u
WHERE NOT EXISTS (SELECT 1 FROM public.dashboard d WHERE d.user_id = u.id)
  AND u.email_confirmed_at IS NOT NULL;

-- Insert missing analytics records for existing users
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
WHERE NOT EXISTS (SELECT 1 FROM public.analytics a WHERE a.user_id = u.id)
  AND u.email_confirmed_at IS NOT NULL;