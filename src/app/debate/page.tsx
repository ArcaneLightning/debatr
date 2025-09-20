'use client';
import ProtectedRoute from '../../components/ProtectedRoute';
import { useDebateData } from '../../hooks/useDebateData';
import { useState, useMemo } from 'react';

import { 
  Users, 
  Clock, 
  Mic, 
  MicOff,
  Pause,
  Settings,
  BarChart3,
  Target,
  Award,
  Bot
} from 'lucide-react';

export default function Debate() {
  const { debateRecords, debateLoading, debateError, userStats, setUserStats, recentDebates, setRecentDebates, debateRooms, setDebateRooms, activeTab, setActiveTab, createRoom, joinRoomByCode, roomLoading, roomError, ...rest } = useDebateData();

  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showJoinModal, setShowJoinModal] = useState(false);
  const [createForm, setCreateForm] = useState({
    topic: '',
    is_public: true,
    is_ai: false,
    ai_mode: 'text',
    max_participants: 8
  });
  const [joinCode, setJoinCode] = useState('');
  const [joinError, setJoinError] = useState('');
  const [creating, setCreating] = useState(false);
  const [joining, setJoining] = useState(false);

  // Compute statistics for the stats tab (all hooks must be above any return)
  const now = new Date();
  const startOfWeek = new Date(now);
  startOfWeek.setDate(now.getDate() - now.getDay());
  startOfWeek.setHours(0, 0, 0, 0);
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

  const completedDebates = useMemo(() =>
    (debateRecords || []).filter((d: any) => d.status === 'completed'),
    [debateRecords]
  );

  const trends = useMemo(() => {
    const filterByDate = (date: Date) =>
      completedDebates.filter((d: any) => new Date(d.created_at) >= date);
    const getWinRate = (records: any[]) => {
      if (!records.length) return 0;
      const wins = records.filter((d: any) => d.user_stats && d.user_stats.wins > 0).length;
      return Math.round((wins / records.length) * 100);
    };
    const weekRecords = filterByDate(startOfWeek);
    const monthRecords = filterByDate(startOfMonth);
    return {
      week: getWinRate(weekRecords),
      month: getWinRate(monthRecords),
      overall: getWinRate(completedDebates)
    };
  }, [completedDebates, startOfWeek, startOfMonth]);

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    completedDebates.forEach((d: any) => {
      const cat: string = d.category || 'Other';
      counts[cat] = (counts[cat] || 0) + 1;
    });
    return counts;
  }, [completedDebates]);

  const difficultyCounts = useMemo(() => {
    const counts: Record<'Beginner'|'Intermediate'|'Advanced', number> = { Beginner: 0, Intermediate: 0, Advanced: 0 };
    completedDebates.forEach((d: any) => {
      const diff = (d.difficulty as 'Beginner'|'Intermediate'|'Advanced') || 'Beginner';
      if (counts[diff] !== undefined) counts[diff] += 1;
    });
    return counts;
  }, [completedDebates]);

  if (debateLoading) {
    return (
      <ProtectedRoute>
        <div className="min-h-screen flex items-center justify-center bg-gray-900 text-white">
          <div className="text-lg">Loading debate data...</div>
        </div>
      </ProtectedRoute>
    );
  }

  // If no debateRecords, show empty stats and a friendly message
  const isEmpty = !debateRecords || debateRecords.length === 0;
  const displayStats = isEmpty ? {
    totalDebates: 0,
    wins: 0,
    winRate: 0,
    averageScore: 0,
    rank: 'Unranked',
    points: 0
  } : userStats;
  const displayRecentDebates = isEmpty ? [] : recentDebates;

  const {
    selectedRoom,
    setSelectedRoom,
    isInDebate,
    setIsInDebate,
    debateTime,
    setDebateTime,
    isSpeaking,
    setIsSpeaking,
    aiDebate,
    setAiDebate,
    startAIDebate,
    endAIDebate,
    addUserArgument,
    completeDebateWithResult
  } = rest;

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const joinRoom = (room: any) => {
    setSelectedRoom(room);
    setIsInDebate(true);
  };

  // Modal handlers
  const handleCreateRoom = async () => {
    setCreating(true);
    await createRoom({
      topic: createForm.topic,
      is_public: createForm.is_public,
      is_ai: createForm.is_ai,
      max_participants: createForm.max_participants
    });
    setCreating(false);
    setShowCreateModal(false);
    setCreateForm({ topic: '', is_public: true, is_ai: false, ai_mode: 'text', max_participants: 8 });
  };

  const handleJoinRoom = async () => {
    setJoining(true);
    setJoinError('');
    const result = await joinRoomByCode(joinCode.trim().toUpperCase());
    setJoining(false);
    if (result.error) {
      setJoinError(result.error);
    } else {
      setShowJoinModal(false);
      setJoinCode('');
      // Optionally: setSelectedRoom(result.room) and setIsInDebate(true)
    }
  };

  return (
    <ProtectedRoute>
      <div className="min-h-screen bg-gray-900 text-white">
      {/* Header */}
      <div className="border-b border-gray-800 bg-gray-900/50 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold bg-gradient-to-r from-green-400 to-blue-400 bg-clip-text text-transparent">
                Debate Arena
              </h1>
              <p className="text-gray-400 mt-1">Challenge opponents and improve your debating skills</p>
              {isEmpty && (
                <div className="mt-2 text-yellow-400 text-sm font-medium">No debate data yet. Join or start a debate to see your stats!</div>
              )}
            </div>
            <div className="flex items-center space-x-4">
              <button
                onClick={() => setShowCreateModal(true)}
                className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded-lg transition-colors"
              >
                + Create Room
              </button>
              <button
                onClick={() => setShowJoinModal(true)}
                className="bg-green-500 hover:bg-green-600 text-white px-4 py-2 rounded-lg transition-colors"
              >
                Join by Code
              </button>
              <div className="bg-gray-800 rounded-lg px-4 py-2">
                <div className="text-sm text-gray-400">Rank</div>
                <div className="text-lg font-semibold text-yellow-400">{displayStats.rank}</div>
              </div>
              <div className="bg-gray-800 rounded-lg px-4 py-2">
                <div className="text-sm text-gray-400">Points</div>
                <div className="text-lg font-semibold">{displayStats.points}</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Tabs */}
        <div className="flex space-x-1 bg-gray-800/50 rounded-lg p-1 mb-8">
          <button
            onClick={() => setActiveTab('rooms')}
            className={`flex-1 py-2 px-4 rounded-md transition-colors ${
              activeTab === 'rooms'
                ? 'bg-blue-500 text-white'
                : 'text-gray-400 hover:text-white'
            }`}
          >
            Debate Rooms
          </button>
          <button
            onClick={() => setActiveTab('stats')}
            className={`flex-1 py-2 px-4 rounded-md transition-colors ${
              activeTab === 'stats'
                ? 'bg-blue-500 text-white'
                : 'text-gray-400 hover:text-white'
            }`}
          >
            Statistics
          </button>
          <button
            onClick={() => setActiveTab('history')}
            className={`flex-1 py-2 px-4 rounded-md transition-colors ${
              activeTab === 'history'
                ? 'bg-blue-500 text-white'
                : 'text-gray-400 hover:text-white'
            }`}
          >
            History
          </button>
        </div>

        {activeTab === 'rooms' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Debate Rooms */}
            <div className="lg:col-span-2">
              <h2 className="text-xl font-semibold mb-6">Available Rooms</h2>
              <div className="space-y-4">
                {debateRooms.map((room) => (
                  <div
                    key={room.id}
                    className="bg-gray-800/50 backdrop-blur-sm rounded-xl p-6 border border-gray-700 hover:border-gray-600 transition-all duration-300"
                  >
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex-1">
                        <h3 className="text-lg font-semibold mb-2">{room.topic}</h3>
                        <div className="flex items-center space-x-4 text-sm text-gray-400">
                          <span className="flex items-center">
                            <Users className="w-4 h-4 mr-1" />
                            {room.participants}/{room.maxParticipants}
                          </span>
                          <span className="flex items-center">
                            <Clock className="w-4 h-4 mr-1" />
                            {room.timeLimit} min
                          </span>
                          <span className={`px-2 py-1 rounded-full text-xs ${
                            room.difficulty === 'Beginner' ? 'bg-green-500/20 text-green-400' :
                            room.difficulty === 'Intermediate' ? 'bg-yellow-500/20 text-yellow-400' :
                            'bg-red-500/20 text-red-400'
                          }`}>
                            {room.difficulty}
                          </span>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className={`px-3 py-1 rounded-full text-xs font-medium ${
                          room.status === 'active' ? 'bg-green-500/20 text-green-400' :
                          room.status === 'waiting' ? 'bg-yellow-500/20 text-yellow-400' :
                          'bg-gray-500/20 text-gray-400'
                        }`}>
                          {room.status === 'active' ? 'Active' :
                           room.status === 'waiting' ? 'Waiting' : 'Full'}
                        </div>
                      </div>
                    </div>
                    
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-400">{room.category}</span>
                      <button
                        onClick={() => joinRoom(room)}
                        disabled={room.status === 'full'}
                        className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                          room.status === 'full'
                            ? 'bg-gray-700 text-gray-500 cursor-not-allowed'
                            : 'bg-blue-500 hover:bg-blue-600 text-white'
                        }`}
                      >
                        {room.status === 'full' ? 'Full' : 'Join Room'}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Sidebar: Stats */}
            <div>
              <h2 className="text-xl font-semibold mb-6">Your Stats</h2>
              <div className="space-y-4">
                <div className="bg-gray-800/50 backdrop-blur-sm rounded-xl p-6 border border-gray-700">
                  <div className="text-center">
                    <div className="text-3xl font-bold text-green-400 mb-2">{displayStats.winRate}%</div>
                    <div className="text-sm text-gray-400">Win Rate</div>
                  </div>
                </div>

                <div className="bg-gray-800/50 backdrop-blur-sm rounded-xl p-6 border border-gray-700">
                  <div className="grid grid-cols-2 gap-4 text-center">
                    <div>
                      <div className="text-2xl font-bold text-blue-400">{displayStats.totalDebates}</div>
                      <div className="text-sm text-gray-400">Total Debates</div>
                    </div>
                    <div>
                      <div className="text-2xl font-bold text-yellow-400">{displayStats.wins}</div>
                      <div className="text-sm text-gray-400">Wins</div>
                    </div>
                  </div>
                </div>

                <div className="bg-gray-800/50 backdrop-blur-sm rounded-xl p-6 border border-gray-700">
                  <div className="text-center">
                    <div className="text-2xl font-bold text-purple-400">{displayStats.averageScore}</div>
                    <div className="text-sm text-gray-400">Average Score</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'stats' && (
          <div className="space-y-8">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="bg-gray-800/50 backdrop-blur-sm rounded-xl p-6 border border-gray-700">
                <h3 className="font-semibold mb-4">Performance Trends</h3>
                <div className="space-y-3">
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-400">This Week</span>
                    <span className="text-sm font-medium">{trends.week}%</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-400">This Month</span>
                    <span className="text-sm font-medium">{trends.month}%</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-400">Overall</span>
                    <span className="text-sm font-medium">{trends.overall}%</span>
                  </div>
                </div>
              </div>

              <div className="bg-gray-800/50 backdrop-blur-sm rounded-xl p-6 border border-gray-700">
                <h3 className="font-semibold mb-4">Category Breakdown</h3>
                <div className="space-y-3">
                  {Object.keys(categoryCounts).length === 0 ? (
                    <div className="text-gray-400 text-sm">No data</div>
                  ) : (
                    (Object.entries(categoryCounts) as [string, number][]).map(([cat, count]: [string, number]) => (
                      <div className="flex justify-between" key={cat}>
                        <span className="text-sm text-gray-400">{cat}</span>
                        <span className="text-sm font-medium">{count}</span>
                  </div>
                    ))
                  )}
                </div>
              </div>

              <div className="bg-gray-800/50 backdrop-blur-sm rounded-xl p-6 border border-gray-700">
                <h3 className="font-semibold mb-4">Difficulty Levels</h3>
                <div className="space-y-3">
                  {Object.values(difficultyCounts).every((v: number) => v === 0) ? (
                    <div className="text-gray-400 text-sm">No data</div>
                  ) : (
                    (Object.entries(difficultyCounts) as [string, number][]).map(([diff, count]: [string, number]) => (
                      <div className="flex justify-between" key={diff}>
                        <span className="text-sm text-gray-400">{diff}</span>
                        <span className="text-sm font-medium">{count}</span>
                  </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'history' && (
            <div className="space-y-4">
            <h2 className="text-xl font-semibold mb-6">Debate History</h2>
            {displayRecentDebates.length === 0 ? (
              <div className="text-gray-400 text-center">No debate history yet.</div>
            ) : (
              displayRecentDebates.map((debate) => (
                <div key={debate.id} className="bg-gray-800/50 backdrop-blur-sm rounded-xl p-4 border border-gray-700">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center space-x-2">
                      <span className="text-sm font-medium">{debate.topic}</span>
                      <span className="text-xs text-gray-400">vs {debate.opponent}</span>
                    </div>
                    <span className="text-xs text-gray-400">{debate.date}</span>
                    </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-blue-400">Score: {debate.score}</span>
                    <span className={`font-medium ${debate.result === 'Win' ? 'text-green-400' : 'text-red-400'}`}>{debate.result}</span>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {/* Active Debate Modal */}
        {isInDebate && selectedRoom && (
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50">
            <div className="bg-gray-800 rounded-xl p-8 max-w-2xl w-full mx-4">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-semibold">Active Debate</h2>
                <button
                  onClick={() => setIsInDebate(false)}
                  className="text-gray-400 hover:text-white"
                >
                  ✕
                </button>
              </div>
              
              <div className="mb-6">
                <h3 className="font-medium mb-2">{selectedRoom.topic}</h3>
                <div className="flex items-center space-x-4 text-sm text-gray-400">
                  <span>Time: {formatTime(debateTime)}</span>
                  <span>Participants: {selectedRoom.participants}</span>
                </div>
              </div>

              <div className="space-y-4">
                <div className="bg-gray-700 rounded-lg p-4">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium">Your Turn</span>
                    <span className="text-sm text-gray-400">30s remaining</span>
                  </div>
                  <div className="flex items-center space-x-4">
                    <button
                      onClick={() => setIsSpeaking(!isSpeaking)}
                      className={`p-3 rounded-full ${
                        isSpeaking ? 'bg-red-500 hover:bg-red-600' : 'bg-green-500 hover:bg-green-600'
                      }`}
                    >
                      {isSpeaking ? (
                        <MicOff className="w-5 h-5 text-white" />
                      ) : (
                        <Mic className="w-5 h-5 text-white" />
                      )}
                    </button>
                    <span className="text-sm text-gray-300">
                      {isSpeaking ? 'Speaking...' : 'Click to speak'}
                    </span>
                  </div>
                </div>

                <div className="bg-gray-700 rounded-lg p-4">
                  <h4 className="font-medium mb-2">Chat</h4>
                  <div className="space-y-2 text-sm">
                    <div className="flex space-x-2">
                      <span className="text-blue-400">Sarah:</span>
                      <span>Great point about the economic impact!</span>
                    </div>
                    <div className="flex space-x-2">
                      <span className="text-green-400">Mike:</span>
                      <span>But what about the social consequences?</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* AI Debate Modal */}
        {aiDebate.isActive && (
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50">
            <div className="bg-gray-800 rounded-xl p-8 max-w-4xl w-full mx-4 max-h-[90vh] overflow-y-auto">
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center space-x-3">
                  <Bot className="w-6 h-6 text-blue-400" />
                  <h2 className="text-xl font-semibold">AI Debate</h2>
                </div>
                <button
                  onClick={() => endAIDebate()}
                  className="text-gray-400 hover:text-white"
                >
                  ✕
                </button>
              </div>
              
              <div className="mb-6">
                <h3 className="font-medium mb-2">{aiDebate.debateTopic}</h3>
                <div className="flex items-center space-x-4 text-sm text-gray-400">
                  <span>Time: {formatTime(aiDebate.timeRemaining)}</span>
                  <span className={`px-2 py-1 rounded-full text-xs ${
                    aiDebate.currentTurn === 'user' ? 'bg-blue-500/20 text-blue-400' : 'bg-green-500/20 text-green-400'
                  }`}>
                    {aiDebate.currentTurn === 'user' ? 'Your Turn' : 'AI Turn'}
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* User Arguments */}
                <div className="space-y-4">
                  <h4 className="font-medium text-blue-400">Your Arguments</h4>
                  {aiDebate.userArguments.length > 0 ? (
                    <div className="space-y-3">
                      {aiDebate.userArguments.map((argument, index) => (
                        <div key={index} className="bg-blue-500/10 border border-blue-500/20 rounded-lg p-4">
                          <p className="text-sm">{argument}</p>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="bg-gray-700 rounded-lg p-4 text-center">
                      <p className="text-gray-400 text-sm">No arguments yet</p>
                    </div>
                  )}
                  
                  {aiDebate.currentTurn === 'user' && (
                    <div className="bg-gray-700 rounded-lg p-4">
                      <textarea
                        placeholder="Type your argument..."
                        className="w-full bg-gray-800 border border-gray-600 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-blue-500 text-sm"
                        rows={3}
                        onKeyPress={(e) => {
                          if (e.key === 'Enter' && !e.shiftKey && e.currentTarget.value.trim()) {
                            e.preventDefault();
                            addUserArgument(e.currentTarget.value.trim());
                            e.currentTarget.value = '';
                          }
                        }}
                      />
                      <div className="mt-2 text-xs text-gray-400">
                        Press Enter to submit your argument
                      </div>
                    </div>
                  )}
                </div>

                {/* AI Arguments */}
                <div className="space-y-4">
                  <h4 className="font-medium text-green-400">AI Arguments</h4>
                  {aiDebate.aiArguments.length > 0 ? (
                    <div className="space-y-3">
                      {aiDebate.aiArguments.map((argument, index) => (
                        <div key={index} className="bg-green-500/10 border border-green-500/20 rounded-lg p-4">
                          <p className="text-sm">{argument}</p>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="bg-gray-700 rounded-lg p-4 text-center">
                      <p className="text-gray-400 text-sm">AI hasn't responded yet</p>
                    </div>
                  )}
                  
                  {aiDebate.currentTurn === 'ai' && aiDebate.aiResponse && (
                    <div className="bg-green-500/10 border border-green-500/20 rounded-lg p-4">
                      <p className="text-sm">{aiDebate.aiResponse}</p>
                    </div>
                  )}
                </div>
              </div>

              <div className="mt-6 space-y-4">
                <div className="text-center text-gray-400 text-sm mb-2">How did you perform?</div>
                <div className="flex justify-center space-x-3">
                  <button
                    onClick={() => completeDebateWithResult('win', 8.5)}
                    className="bg-green-500 hover:bg-green-600 text-white py-2 px-4 rounded-lg transition-colors text-sm"
                  >
                    I Won 🎉
                  </button>
                  <button
                    onClick={() => completeDebateWithResult('draw', 7.0)}
                    className="bg-yellow-500 hover:bg-yellow-600 text-white py-2 px-4 rounded-lg transition-colors text-sm"
                  >
                    Draw 🤝
                  </button>
                  <button
                    onClick={() => completeDebateWithResult('loss', 6.5)}
                    className="bg-red-500 hover:bg-red-600 text-white py-2 px-4 rounded-lg transition-colors text-sm"
                  >
                    I Lost 📚
                  </button>
                </div>
                <div className="flex justify-center">
                  <button
                    onClick={() => endAIDebate()}
                    className="bg-gray-600 hover:bg-gray-700 text-white py-1 px-4 rounded-lg transition-colors text-sm"
                  >
                    End Without Result
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Create Room Modal */}
        {showCreateModal && (
          <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50">
            <div className="bg-gray-900 rounded-xl p-8 w-full max-w-md border border-gray-700">
              <h2 className="text-xl font-semibold mb-4">Create Debate Room</h2>
              <div className="space-y-4">
                <input
                  type="text"
                  placeholder="Debate topic..."
                  value={createForm.topic}
                  onChange={e => setCreateForm(f => ({ ...f, topic: e.target.value }))}
                  className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-blue-500"
                />
                <div className="flex items-center space-x-4">
                  <label className="flex items-center space-x-2">
                    <input
                      type="checkbox"
                      checked={createForm.is_public}
                      onChange={e => setCreateForm(f => ({ ...f, is_public: e.target.checked }))}
                    />
                    <span className="text-gray-300">Public Room</span>
                  </label>
                  <label className="flex items-center space-x-2">
                    <input
                      type="checkbox"
                      checked={createForm.is_ai}
                      onChange={e => setCreateForm(f => ({ ...f, is_ai: e.target.checked }))}
                    />
                    <span className="text-gray-300">Debate with AI</span>
                  </label>
                </div>
                {createForm.is_ai && (
                  <div className="flex items-center space-x-4">
                    <label className="flex items-center space-x-2">
                      <input
                        type="radio"
                        name="ai_mode"
                        value="text"
                        checked={createForm.ai_mode === 'text'}
                        onChange={() => setCreateForm(f => ({ ...f, ai_mode: 'text' }))}
                      />
                      <span className="text-gray-300">Text</span>
                    </label>
                    <label className="flex items-center space-x-2">
                      <input
                        type="radio"
                        name="ai_mode"
                        value="audio"
                        checked={createForm.ai_mode === 'audio'}
                        onChange={() => setCreateForm(f => ({ ...f, ai_mode: 'audio' }))}
                      />
                      <span className="text-gray-300">Audio</span>
                    </label>
                  </div>
                )}
                <div>
                  <label className="block text-gray-300 mb-1">Max Participants</label>
                  <input
                    type="number"
                    min={2}
                    max={20}
                    value={createForm.max_participants}
                    onChange={e => setCreateForm(f => ({ ...f, max_participants: Number(e.target.value) }))}
                    className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-blue-500"
                  />
                </div>
                <div className="flex justify-end space-x-3 mt-4">
                  <button
                    onClick={() => setShowCreateModal(false)}
                    className="bg-gray-700 hover:bg-gray-600 text-white px-4 py-2 rounded-lg"
                    disabled={creating}
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleCreateRoom}
                    className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded-lg"
                    disabled={creating || !createForm.topic}
                  >
                    {creating ? 'Creating...' : 'Create Room'}
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Join Room Modal */}
        {showJoinModal && (
          <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50">
            <div className="bg-gray-900 rounded-xl p-8 w-full max-w-md border border-gray-700">
              <h2 className="text-xl font-semibold mb-4">Join Room by Code</h2>
              <div className="space-y-4">
                <input
                  type="text"
                  placeholder="Enter room code..."
                  value={joinCode}
                  onChange={e => setJoinCode(e.target.value)}
                  className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-blue-500 uppercase"
                  maxLength={8}
                />
                {joinError && <div className="text-red-400 text-sm">{joinError}</div>}
                <div className="flex justify-end space-x-3 mt-4">
                  <button
                    onClick={() => setShowJoinModal(false)}
                    className="bg-gray-700 hover:bg-gray-600 text-white px-4 py-2 rounded-lg"
                    disabled={joining}
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleJoinRoom}
                    className="bg-green-500 hover:bg-green-600 text-white px-4 py-2 rounded-lg"
                    disabled={joining || !joinCode}
                  >
                    {joining ? 'Joining...' : 'Join Room'}
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
    </ProtectedRoute>
  );
} 