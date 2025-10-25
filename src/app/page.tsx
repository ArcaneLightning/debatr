'use client';
import { Mic, MessageCircle, Users, BarChart3, Trophy, Target, Sparkles, Zap } from 'lucide-react';
import { useForensIQData } from '../hooks/useForensIQData';

export default function Home() {
  const {
    stats,
    getStatsFormatted
  } = useForensIQData();

  const formattedStats = getStatsFormatted();

  return (
    <div className="min-h-screen bg-black text-white">
      {/* Hero Section */}
      <section className="relative px-6 py-20 md:py-32 overflow-hidden">
        {/* Background gradient */}
        <div className="absolute inset-0 bg-gradient-to-br from-cyan-900/20 via-black to-green-900/20 pointer-events-none" />
        
        <div className="relative max-w-6xl mx-auto">
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 mb-6 text-xs font-medium bg-cyan-500/10 border border-cyan-500/20 rounded-full text-cyan-300">
              <Sparkles className="w-3.5 h-3.5" />
              AI-Powered Platform
        </div>
            
            <h1 className="text-5xl md:text-7xl font-bold leading-tight mb-6">
              Practice Speech.<br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-green-400">Win Debates.</span>
        </h1>
            
            <p className="text-xl text-gray-400 mb-10 max-w-2xl">
              Real-time AI feedback on your speaking. Track improvement. Build confidence. 
              Whether you're preparing for a tournament or a presentation, we've got you covered.
            </p>
            
            <div className="flex flex-wrap gap-4 mb-8">
              <a href="/signup" className="inline-flex items-center gap-2 px-6 py-3 bg-cyan-500 hover:bg-cyan-400 text-black font-semibold rounded-lg transition-colors">
                Get Started
                <Zap className="w-4 h-4" />
              </a>
              <button 
                onClick={() => {
                  const element = document.getElementById('features');
                  if (element) {
                    const offset = 80; // Offset from top in pixels
                    const elementPosition = element.getBoundingClientRect().top;
                    const offsetPosition = elementPosition + window.pageYOffset - offset;

                    window.scrollTo({
                      top: offsetPosition,
                      behavior: 'smooth'
                    });
                  }
                }}
                className="inline-flex items-center gap-2 px-6 py-3 border border-gray-700 hover:border-gray-600 text-white rounded-lg transition-colors"
              >
                See Features
              </button>
            </div>
            
            <div className="flex items-center gap-6 text-sm text-gray-500">
              <span>Free to use</span>
              <span>•</span>
              <span>No setup required</span>
              <span>•</span>
              <span>Works instantly</span>
            </div>
        </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="px-6 py-16 border-y border-gray-800">
        <div className="max-w-6xl mx-auto">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            <div>
              <div className="text-4xl font-bold text-white mb-2">{formattedStats.practiceSessions}+</div>
              <div className="text-gray-500 text-sm">Practice Sessions</div>
            </div>
            <div>
              <div className="text-4xl font-bold text-white mb-2">{formattedStats.activeUsers}+</div>
              <div className="text-gray-500 text-sm">Active Users</div>
            </div>
            <div>
              <div className="text-4xl font-bold text-white mb-2">{formattedStats.topicsAvailable}+</div>
              <div className="text-gray-500 text-sm">Practice Topics</div>
            </div>
            <div>
              <div className="text-4xl font-bold text-white mb-2">{formattedStats.averageImprovement}</div>
              <div className="text-gray-500 text-sm">Avg Improvement</div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="px-6 py-20">
        <div className="max-w-6xl mx-auto">
          <div className="mb-16">
            <h2 className="text-4xl md:text-5xl font-bold mb-4">
              Built for serious speakers
            </h2>
            <p className="text-xl text-gray-400 max-w-2xl">
              Everything you need to practice, analyze, and improve your speaking skills.
            </p>
          </div>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            <div className="border border-gray-800 rounded-xl p-6 hover:border-gray-700 transition-colors">
              <Mic className="w-8 h-8 text-cyan-400 mb-4" />
              <h3 className="text-xl font-bold mb-2">AI Speech Analysis</h3>
              <p className="text-gray-400 mb-4">
                Get instant feedback on pronunciation, pacing, filler words, and delivery using Azure Speech AI.
              </p>
              <div className="flex flex-wrap gap-2">
                <span className="text-xs px-2 py-1 bg-gray-800 rounded">Pronunciation</span>
                <span className="text-xs px-2 py-1 bg-gray-800 rounded">Pacing</span>
                <span className="text-xs px-2 py-1 bg-gray-800 rounded">Fluency</span>
              </div>
            </div>
            
            <div className="border border-gray-800 rounded-xl p-6 hover:border-gray-700 transition-colors">
              <MessageCircle className="w-8 h-8 text-green-400 mb-4" />
              <h3 className="text-xl font-bold mb-2">Debate Practice</h3>
              <p className="text-gray-400 mb-4">
                Practice against AI opponents or join live debate rooms. Perfect for tournament prep.
              </p>
              <div className="flex flex-wrap gap-2">
                <span className="text-xs px-2 py-1 bg-gray-800 rounded">AI Opponents</span>
                <span className="text-xs px-2 py-1 bg-gray-800 rounded">Live Rooms</span>
                <span className="text-xs px-2 py-1 bg-gray-800 rounded">Scoring</span>
              </div>
            </div>
            
            <div className="border border-gray-800 rounded-xl p-6 hover:border-gray-700 transition-colors">
              <BarChart3 className="w-8 h-8 text-orange-400 mb-4" />
              <h3 className="text-xl font-bold mb-2">Progress Analytics</h3>
              <p className="text-gray-400 mb-4">
                Track your improvement over time with detailed metrics and performance insights.
              </p>
              <div className="flex flex-wrap gap-2">
                <span className="text-xs px-2 py-1 bg-gray-800 rounded">Charts</span>
                <span className="text-xs px-2 py-1 bg-gray-800 rounded">History</span>
                <span className="text-xs px-2 py-1 bg-gray-800 rounded">Goals</span>
              </div>
            </div>
            
            <div className="border border-gray-800 rounded-xl p-6 hover:border-gray-700 transition-colors">
              <svg className="w-8 h-8 text-blue-400 mb-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
              <h3 className="text-xl font-bold mb-2">Evidence Cards</h3>
              <p className="text-gray-400 mb-4">
                Build and organize your debate evidence. Create cards, cite sources, and access them instantly during practice.
              </p>
              <div className="flex flex-wrap gap-2">
                <span className="text-xs px-2 py-1 bg-gray-800 rounded">Citations</span>
                <span className="text-xs px-2 py-1 bg-gray-800 rounded">Organization</span>
                <span className="text-xs px-2 py-1 bg-gray-800 rounded">Quick Access</span>
              </div>
            </div>
            
            <div className="border border-gray-800 rounded-xl p-6 hover:border-gray-700 transition-colors">
              <Users className="w-8 h-8 text-purple-400 mb-4" />
              <h3 className="text-xl font-bold mb-2">Team Features</h3>
              <p className="text-gray-400 mb-4">
                Practice with peers, share feedback, and grow together in a collaborative environment.
              </p>
              <div className="flex flex-wrap gap-2">
                <span className="text-xs px-2 py-1 bg-gray-800 rounded">Collaboration</span>
                <span className="text-xs px-2 py-1 bg-gray-800 rounded">Feedback</span>
                <span className="text-xs px-2 py-1 bg-gray-800 rounded">Groups</span>
              </div>
                </div>
            
            <div className="border border-gray-800 rounded-xl p-6 hover:border-gray-700 transition-colors">
              <Target className="w-8 h-8 text-pink-400 mb-4" />
              <h3 className="text-xl font-bold mb-2">Custom Goals</h3>
              <p className="text-gray-400 mb-4">
                Set personalized practice targets and track your consistency with smart reminders.
              </p>
              <div className="flex flex-wrap gap-2">
                <span className="text-xs px-2 py-1 bg-gray-800 rounded">Weekly Goals</span>
                <span className="text-xs px-2 py-1 bg-gray-800 rounded">Reminders</span>
                <span className="text-xs px-2 py-1 bg-gray-800 rounded">Streaks</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section className="px-6 py-20 bg-gradient-to-b from-black to-gray-900">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-3xl md:text-4xl font-bold mb-12">How it works</h2>
          
          <div className="space-y-8">
            <div className="flex gap-6 items-start">
              <div className="flex-shrink-0 w-8 h-8 rounded-full bg-cyan-500/20 flex items-center justify-center text-cyan-400 font-bold">
                1
              </div>
              <div>
                <h3 className="text-xl font-semibold mb-2">Pick a topic</h3>
                <p className="text-gray-400">
                  Choose from 200+ practice topics or create your own. From persuasive speeches to policy debates.
                </p>
        </div>
        </div>
            
            <div className="flex gap-6 items-start">
              <div className="flex-shrink-0 w-8 h-8 rounded-full bg-cyan-500/20 flex items-center justify-center text-cyan-400 font-bold">
                2
              </div>
              <div>
                <h3 className="text-xl font-semibold mb-2">Record or speak</h3>
                <p className="text-gray-400">
                  Record your speech or engage in a live debate. Our AI listens and analyzes in real-time.
                </p>
              </div>
        </div>
            
            <div className="flex gap-6 items-start">
              <div className="flex-shrink-0 w-8 h-8 rounded-full bg-cyan-500/20 flex items-center justify-center text-cyan-400 font-bold">
                3
              </div>
                <div>
                <h3 className="text-xl font-semibold mb-2">Get feedback & improve</h3>
                <p className="text-gray-400">
                  Receive detailed analysis on pronunciation, pacing, content, and more. Track your progress over time.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Additional Features */}
      <section className="px-6 py-20">
        <div className="max-w-6xl mx-auto">
          <div className="grid md:grid-cols-3 gap-6 mb-8">
            <div className="border border-gray-800 rounded-lg p-5">
              <Trophy className="w-6 h-6 text-yellow-400 mb-3" />
              <h3 className="font-semibold mb-2">Track achievements</h3>
              <p className="text-sm text-gray-400">Earn badges and celebrate milestones as you improve</p>
            </div>
            <div className="border border-gray-800 rounded-lg p-5">
              <Target className="w-6 h-6 text-pink-400 mb-3" />
              <h3 className="font-semibold mb-2">Set goals</h3>
              <p className="text-sm text-gray-400">Create custom practice targets and stay consistent</p>
            </div>
            <div className="border border-gray-800 rounded-lg p-5">
              <Sparkles className="w-6 h-6 text-cyan-400 mb-3" />
              <h3 className="font-semibold mb-2">AI-powered insights</h3>
              <p className="text-sm text-gray-400">Get smart recommendations based on your performance</p>
        </div>
              </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="px-6 py-24 bg-gradient-to-br from-cyan-900/20 to-green-900/20">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-4xl md:text-5xl font-bold mb-6">
            Start practicing today
          </h2>
          <p className="text-xl text-gray-400 mb-10">
            Join thousands of speakers improving their skills with ForensIQ
          </p>
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <a href="/signup" className="inline-flex items-center justify-center gap-2 px-8 py-4 bg-cyan-500 hover:bg-cyan-400 text-black font-semibold rounded-lg transition-colors">
              Get Started Free
            </a>
            <a href="/signin" className="inline-flex items-center justify-center gap-2 px-8 py-4 border border-gray-700 hover:border-gray-600 text-white rounded-lg transition-colors">
              Sign In
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}
