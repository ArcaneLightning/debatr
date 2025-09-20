-- Apply all database fixes

-- Immediately execute comprehensive fix for all existing users
UPDATE public.dashboard 
SET quick_actions = '[
  {"icon": "Mic", "color": "bg-blue-500/20", "title": "Start Practice", "description": "Begin a new speech session", "href": "/practice"},
  {"icon": "Users", "color": "bg-green-500/20", "title": "Join Debate", "description": "Find an active debate room", "href": "/debate"},
  {"icon": "BarChart3", "color": "bg-purple-500/20", "title": "View Analytics", "description": "Check your progress", "href": "/analytics"}
]'::jsonb;

-- Recalculate all dashboard statistics from practice records
WITH practice_stats AS (
  SELECT 
    p.user_id,
    COUNT(*) as speech_count,
    ROUND(AVG(
      CASE 
        WHEN p.feedback ? 'overallScore' THEN (p.feedback->>'overallScore')::numeric
        ELSE NULL
      END
    )::numeric, 1) as avg_score,
    ROUND((SUM(COALESCE(p.practice_time, 3)) / 60.0)::numeric, 1) as practice_hours
  FROM public.practice p
  WHERE p.feedback IS NOT NULL
    AND p.feedback ? 'overallScore'
    AND (p.feedback->>'overallScore')::numeric > 0
  GROUP BY p.user_id
)
UPDATE public.dashboard d
SET 
  total_speeches = COALESCE(practice_stats.speech_count, 0),
  average_score = COALESCE(practice_stats.avg_score, 0),
  practice_hours = COALESCE(practice_stats.practice_hours, 0)
FROM practice_stats
WHERE d.user_id = practice_stats.user_id;

-- Update recent activities with actual practice data
WITH recent_practice AS (
  SELECT 
    p.user_id,
    jsonb_agg(
      jsonb_build_object(
        'id', extract(epoch from p.created_at)::bigint,
        'date', p.created_at::text,
        'type', 'speech',
        'score', COALESCE((p.feedback->>'overallScore')::numeric, 0),
        'title', COALESCE(
          NULLIF(p.topic, ''), 
          NULLIF(p.custom_topic, ''), 
          'Speech Practice'
        ),
        'duration', COALESCE(p.practice_time, 3) || ' min'
      ) ORDER BY p.created_at DESC
    ) as activities
  FROM (
    SELECT DISTINCT ON (user_id) 
      user_id, created_at, topic, custom_topic, practice_time, feedback
    FROM public.practice 
    WHERE feedback IS NOT NULL
    ORDER BY user_id, created_at DESC
    LIMIT 5
  ) p
  GROUP BY p.user_id
)
UPDATE public.dashboard d
SET recent_activities = COALESCE(recent_practice.activities, '[]'::jsonb)
FROM recent_practice
WHERE d.user_id = recent_practice.user_id;

-- Sync analytics with dashboard data
UPDATE public.analytics a
SET key_metrics = jsonb_build_object(
  'total_sessions', d.total_speeches,
  'average_score', d.average_score,
  'practice_hours', d.practice_hours,
  'win_rate', 0,
  'total_debates', 0,
  'total_wins', 0
)
FROM public.dashboard d
WHERE a.user_id = d.user_id;