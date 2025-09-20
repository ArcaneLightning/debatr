-- Debug and fix data inconsistencies

-- First, let's fix any existing users who might have malformed quick_actions
UPDATE public.dashboard 
SET quick_actions = '[
  {"icon": "Mic", "color": "bg-blue-500/20", "title": "Start Practice", "description": "Begin a new speech session", "href": "/practice"},
  {"icon": "Users", "color": "bg-green-500/20", "title": "Join Debate", "description": "Find an active debate room", "href": "/debate"},
  {"icon": "BarChart3", "color": "bg-purple-500/20", "title": "View Analytics", "description": "Check your progress", "href": "/analytics"}
]'::jsonb
WHERE quick_actions IS NULL 
   OR quick_actions = '[]'::jsonb 
   OR NOT (quick_actions::text LIKE '%"href"%');

-- Recalculate dashboard averages based on actual practice records
UPDATE public.dashboard d
SET 
  total_speeches = COALESCE(practice_stats.total_sessions, 0),
  average_score = CASE 
    WHEN practice_stats.total_sessions > 0 THEN practice_stats.avg_score
    ELSE 0
  END,
  practice_hours = COALESCE(practice_stats.total_minutes, 0) / 60.0
FROM (
  SELECT 
    p.user_id,
    COUNT(*) as total_sessions,
    ROUND(AVG((p.feedback->>'overallScore')::numeric), 2) as avg_score,
    SUM(COALESCE(p.practice_time, 3)) as total_minutes
  FROM public.practice p
  WHERE p.feedback IS NOT NULL 
    AND p.feedback->>'overallScore' IS NOT NULL
    AND (p.feedback->>'overallScore')::numeric > 0
  GROUP BY p.user_id
) practice_stats
WHERE d.user_id = practice_stats.user_id;

-- Update recent activities with actual practice records
UPDATE public.dashboard d
SET recent_activities = practice_activities.activities
FROM (
  SELECT 
    p.user_id,
    COALESCE(
      jsonb_agg(
        jsonb_build_object(
          'id', extract(epoch from p.created_at)::bigint,
          'date', p.created_at,
          'type', 'speech',
          'score', COALESCE((p.feedback->>'overallScore')::numeric, 0),
          'title', COALESCE(p.topic, p.custom_topic, 'Speech Practice'),
          'duration', COALESCE(p.practice_time, 3) || ' min'
        ) ORDER BY p.created_at DESC
      ) FILTER (WHERE p.feedback IS NOT NULL), 
      '[]'::jsonb
    ) as activities
  FROM public.practice p
  GROUP BY p.user_id
) practice_activities
WHERE d.user_id = practice_activities.user_id;