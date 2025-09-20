'use client';

import { useState } from 'react';
import { useDashboardData } from '../../hooks/useDashboardData';
import ProtectedRoute from '../../components/ProtectedRoute';
import { useRouter } from 'next/navigation';
import { Settings, X, Mic, Users, BarChart3 } from 'lucide-react';

export default function Dashboard() {
  const { dashboardRecord, dashboardLoading, dashboardError, stats, recentActivities, quickActions, weeklyProgressPercentage, updateWeeklyGoal } = useDashboardData();
  const router = useRouter();
  const [showSettings, setShowSettings] = useState(false);
  const [newWeeklyGoal, setNewWeeklyGoal] = useState(stats.weeklyGoal);

  // Icon mapping for quick actions
  const iconMap: Record<string, any> = {
    'Mic': Mic,
    'Users': Users,
    'BarChart3': BarChart3,
  };

  const handleSaveSettings = async () => {
    if (newWeeklyGoal !== stats.weeklyGoal) {
      await updateWeeklyGoal(newWeeklyGoal);
    }
    setShowSettings(false);
  };

  // Update local goal when stats change
  if (newWeeklyGoal !== stats.weeklyGoal && !showSettings) {
    setNewWeeklyGoal(stats.weeklyGoal);
  }

  if (dashboardLoading) {
    return (
      <ProtectedRoute>
        <div className="min-h-screen flex items-center justify-center bg-gray-900 text-white">
          <div className="text-lg">Loading dashboard...</div>
        </div>
      </ProtectedRoute>
    );
  }

  // If no dashboardRecord, show empty stats and a friendly message
  const isEmpty = !dashboardRecord;
  const displayStats = isEmpty ? {
    totalSpeeches: 0,
    debateWins: 0,
    averageScore: 0,
    practiceHours: 0,
    weeklyGoal: 1,
    weeklyProgress: 0
  } : stats;
  const displayActivities = isEmpty ? [] : recentActivities;
  const displayWeeklyProgress = isEmpty ? 0 : weeklyProgressPercentage;

  return (
    <ProtectedRoute>
      <div className="min-h-screen bg-gray-900 text-white">
        {/* Header */}
        <div className="border-b border-gray-800 bg-gray-900/50 backdrop-blur-sm">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
                  Dashboard
                </h1>
                <p className="text-gray-400 mt-1">Welcome back! Ready to improve your skills?</p>
                {isEmpty && (
                  <div className="mt-2 text-yellow-400 text-sm font-medium">No dashboard data yet. Start practicing or debating to see your stats!</div>
                )}
              </div>
              <div className="flex items-center space-x-4">
                <div className="bg-gray-800 rounded-lg px-4 py-2">
                  <div className="text-sm text-gray-400">Weekly Goal</div>
                  <div className="text-lg font-semibold">{displayStats.weeklyProgress}/{displayStats.weeklyGoal} sessions</div>
                </div>
                <button
                  onClick={() => setShowSettings(true)}
                  className="bg-gray-800 hover:bg-gray-700 rounded-lg p-3 transition-colors"
                  title="Settings"
                >
                  <Settings className="w-5 h-5 text-gray-400" />
                </button>
              </div>
            </div>
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {/* Stats Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            <div className="bg-gray-800/50 backdrop-blur-sm rounded-xl p-6 border border-gray-700">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-400 text-sm">Total Speeches</p>
                  <p className="text-2xl font-bold">{displayStats.totalSpeeches}</p>
                </div>
                <div className="bg-blue-500/20 p-3 rounded-lg">
                  {/* Mic icon is in quickActions */}
                </div>
              </div>
            </div>

            <div className="bg-gray-800/50 backdrop-blur-sm rounded-xl p-6 border border-gray-700">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-400 text-sm">Debate Wins</p>
                  <p className="text-2xl font-bold">{displayStats.debateWins}</p>
                </div>
                <div className="bg-green-500/20 p-3 rounded-lg">
                  {/* Award icon is in quickActions */}
                </div>
              </div>
            </div>

            <div className="bg-gray-800/50 backdrop-blur-sm rounded-xl p-6 border border-gray-700">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-400 text-sm">Average Score</p>
                  <p className="text-2xl font-bold">{displayStats.averageScore}</p>
                </div>
                <div className="bg-purple-500/20 p-3 rounded-lg">
                  {/* Target icon is in quickActions */}
                </div>
              </div>
            </div>

            <div className="bg-gray-800/50 backdrop-blur-sm rounded-xl p-6 border border-gray-700">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-400 text-sm">Practice Hours</p>
                  <p className="text-2xl font-bold">{displayStats.practiceHours}h</p>
                </div>
                <div className="bg-orange-500/20 p-3 rounded-lg">
                  {/* Clock icon is in quickActions */}
                </div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Quick Actions */}
            <div className="lg:col-span-2">
              <h2 className="text-xl font-semibold mb-6">Quick Actions</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {quickActions.map((action, index) => (
                  <div
                    key={index}
                    className="group bg-gray-800/50 backdrop-blur-sm rounded-xl p-6 border border-gray-700 hover:border-gray-600 transition-all duration-300 cursor-pointer hover:bg-gray-800/70"
                    onClick={() => action.href && router.push(action.href)}
                  >
                    <div className="flex items-center space-x-4">
                      <div className={`${action.color} p-3 rounded-lg group-hover:scale-110 transition-transform duration-300`}>
                        {(() => {
                          const IconComponent = iconMap[action.icon] || Mic;
                          return <IconComponent className="w-6 h-6 text-white" />;
                        })()}
                      </div>
                      <div>
                        <h3 className="font-semibold text-lg">{action.title}</h3>
                        <p className="text-gray-400 text-sm">{action.description}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Recent Activities */}
            <div>
              <h2 className="text-xl font-semibold mb-6">Recent Activities</h2>
              <div className="space-y-4">
                {displayActivities.length === 0 ? (
                  <div className="text-gray-400 text-center">No recent activities yet.</div>
                ) : (
                  displayActivities.map((activity) => (
                    <div key={activity.id} className="bg-gray-800/50 backdrop-blur-sm rounded-xl p-4 border border-gray-700">
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center space-x-2">
                          {/* Icon based on activity type */}
                          <span className="text-sm font-medium">{activity.title}</span>
                        </div>
                        <span className="text-xs text-gray-400">{activity.date}</span>
                      </div>
                      <div className="flex items-center justify-between text-sm">
                        <div className="flex items-center space-x-4">
                          <span className="text-gray-400">{activity.duration}</span>
                          {activity.type === 'speech' && (
                            <span className="text-blue-400">Score: {activity.score}</span>
                          )}
                          {activity.type === 'debate' && (
                            <span className="text-green-400">{activity.result}</span>
                          )}
                        </div>
                        <span className="w-4 h-4 text-gray-400 hover:text-white cursor-pointer">▶</span>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>

          {/* Progress Section */}
          <div className="mt-8 bg-gray-800/50 backdrop-blur-sm rounded-xl p-6 border border-gray-700">
            <h2 className="text-xl font-semibold mb-6">Weekly Progress</h2>
            <div className="flex items-center space-x-4">
              <div className="flex-1">
                <div className="flex justify-between text-sm mb-2">
                  <span className="text-gray-400">Practice Sessions</span>
                  <span className="text-white">{displayStats.weeklyProgress}/{displayStats.weeklyGoal}</span>
                </div>
                <div className="w-full bg-gray-700 rounded-full h-3">
                  <div 
                    className="bg-gradient-to-r from-blue-500 to-purple-500 h-3 rounded-full transition-all duration-500"
                    style={{ width: `${displayWeeklyProgress}%` }}
                  ></div>
                </div>
              </div>
              <div className="text-right">
                <div className="text-2xl font-bold text-blue-400">
                  {displayWeeklyProgress}%
                </div>
                <div className="text-sm text-gray-400">Complete</div>
              </div>
            </div>
          </div>
        </div>

        {/* Settings Modal */}
        {showSettings && (
          <div className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-50">
            <div className="bg-gray-800 rounded-lg p-6 max-w-md w-full mx-4">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-semibold text-white">Dashboard Settings</h2>
                <button
                  onClick={() => setShowSettings(false)}
                  className="text-gray-400 hover:text-white"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Weekly Goal (sessions)
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="50"
                    value={newWeeklyGoal}
                    onChange={(e) => setNewWeeklyGoal(parseInt(e.target.value) || 1)}
                    className="w-full bg-gray-700 border border-gray-600 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-blue-500"
                  />
                  <p className="text-sm text-gray-400 mt-1">
                    Set your target number of practice/debate sessions per week
                  </p>
                </div>
              </div>

              <div className="flex justify-end space-x-3 mt-6">
                <button
                  onClick={() => setShowSettings(false)}
                  className="px-4 py-2 text-gray-400 hover:text-white transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={handleSaveSettings}
                  className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded-lg transition-colors"
                >
                  Save Changes
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </ProtectedRoute>
  );
} 