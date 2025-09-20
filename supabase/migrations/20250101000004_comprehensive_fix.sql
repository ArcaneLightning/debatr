-- Comprehensive fix for dashboard data issues

-- 1. Fix quick_actions for all users to have proper href values
UPDATE public.dashboard 
SET quick_actions = '[
  {"icon": "Mic", "color": "bg-blue-500/20", "title": "Start Practice", "description": "Begin a new speech session", "href": "/practice"},
  {"icon": "Users", "color": "bg-green-500/20", "title": "Join Debate", "description": "Find an active debate room", "href": "/debate"},
  {"icon": "BarChart3", "color": "bg-purple-500/20", "title": "View Analytics", "description": "Check your progress", "href": "/analytics"}
]'::jsonb;

-- 2. Recalculate dashboard statistics based on actual practice records
UPDATE public.dashboard d
SET 
  total_speeches = COALESCE(stats.speech_count, 0),
  average_score = CASE 
    WHEN stats.speech_count > 0 THEN ROUND(stats.avg_score::numeric, 1)
    ELSE 0
  END,
  practice_hours = CASE 
    WHEN stats.total_minutes > 0 THEN ROUND((stats.total_minutes / 60.0)::numeric, 1)
    ELSE 0
  END
FROM (
  SELECT 
    p.user_id,
    COUNT(*) as speech_count,
    AVG(
      CASE 
        WHEN p.feedback ? 'overallScore' THEN (p.feedback->>'overallScore')::numeric
        ELSE NULL
      END
    ) as avg_score,
    SUM(COALESCE(p.practice_time, 3)) as total_minutes
  FROM public.practice p
  WHERE p.feedback IS NOT NULL
  GROUP BY p.user_id
) stats
WHERE d.user_id = stats.user_id;

-- 3. Update recent activities with proper topics and scores from practice records
UPDATE public.dashboard d
SET recent_activities = (
  SELECT COALESCE(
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
    ) FILTER (WHERE p.feedback IS NOT NULL),
    '[]'::jsonb
  )
  FROM public.practice p
  WHERE p.user_id = d.user_id
  LIMIT 5
);

-- 4. Update analytics key_metrics to match dashboard
UPDATE public.analytics a
SET key_metrics = jsonb_build_object(
  'total_sessions', COALESCE(stats.speech_count, 0),
  'average_score', CASE 
    WHEN stats.speech_count > 0 THEN ROUND(stats.avg_score::numeric, 1)
    ELSE 0
  END,
  'practice_hours', CASE 
    WHEN stats.total_minutes > 0 THEN ROUND((stats.total_minutes / 60.0)::numeric, 1)
    ELSE 0
  END,
  'win_rate', 0,
  'total_debates', 0,
  'total_wins', 0
)
FROM (
  SELECT 
    p.user_id,
    COUNT(*) as speech_count,
    AVG(
      CASE 
        WHEN p.feedback ? 'overallScore' THEN (p.feedback->>'overallScore')::numeric
        ELSE NULL
      END
    ) as avg_score,
    SUM(COALESCE(p.practice_time, 3)) as total_minutes
  FROM public.practice p
  WHERE p.feedback IS NOT NULL
  GROUP BY p.user_id
) stats
WHERE a.user_id = stats.user_id;