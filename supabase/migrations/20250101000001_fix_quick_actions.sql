-- Fix existing quick_actions to include href properties

UPDATE public.dashboard 
SET quick_actions = '[
  {"icon": "Mic", "color": "bg-blue-500/20", "title": "Start Practice", "description": "Begin a new speech session", "href": "/practice"},
  {"icon": "Users", "color": "bg-green-500/20", "title": "Join Debate", "description": "Find an active debate room", "href": "/debate"},
  {"icon": "BarChart3", "color": "bg-purple-500/20", "title": "View Analytics", "description": "Check your progress", "href": "/analytics"}
]'::jsonb
WHERE quick_actions IS NOT NULL 
  AND (
    quick_actions::text LIKE '%"href"%' = false 
    OR quick_actions = '[]'::jsonb
  );