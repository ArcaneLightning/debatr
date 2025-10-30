'use client';
import { Mic, MessageCircle, Users, BarChart3, Award, TrendingUp, Brain, Zap, Sparkles, Target, FileText, Radio, ChartLine, FileStack, Volume2, Gavel, Activity, Layers, UserCog, Flag } from 'lucide-react';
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
            <h2 className="text-4xl md:text-5xl font-bold mb-4 bg-gradient-to-r from-cyan-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
              Built for serious speakers
            </h2>
            <p className="text-xl text-gray-400 max-w-2xl">
              Everything you need to practice, analyze, and improve your speaking skills.
            </p>
          </div>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 items-stretch">
            {/* AI Speech Analysis - Cyan */}
            <div className="group relative overflow-hidden rounded-2xl border border-cyan-500/20 bg-gradient-to-br from-cyan-950/30 via-blue-950/20 to-teal-950/30 backdrop-blur-sm p-7 transition-all duration-500 hover:border-cyan-500/40 hover:shadow-[0_0_30px_rgba(6,182,212,0.2)] hover:-translate-y-1 flex flex-col h-full">
              <div className="absolute inset-0 bg-gradient-to-br from-cyan-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
              
              <div className="relative mb-5">
                <div className="absolute inset-0 bg-cyan-400/20 blur-xl rounded-full scale-150 group-hover:scale-[1.8] transition-transform duration-500"></div>
                <div className="relative w-11 h-11">
                  <Volume2 className="absolute inset-0 w-full h-full text-cyan-400 group-hover:scale-110 transition-transform duration-300" strokeWidth={2} fill="currentColor" fillOpacity="0.12" />
                  <svg viewBox="0 0 24 24" className="absolute inset-0 w-full h-full text-cyan-300 opacity-50" fill="currentColor" opacity="0.25">
                    <rect x="4" y="10" width="2" height="4" rx="1" />
                    <rect x="8" y="8" width="2" height="8" rx="1" />
                    <rect x="12" y="6" width="2" height="12" rx="1" />
                    <rect x="16" y="9" width="2" height="6" rx="1" />
                  </svg>
                </div>
              </div>
              
              <h3 className="text-xl font-bold mb-2.5 bg-gradient-to-r from-cyan-200 to-cyan-400 bg-clip-text text-transparent">
                AI Speech Analysis
              </h3>
              <p className="text-gray-300 leading-relaxed mb-5 text-sm">
                Get instant feedback on pronunciation, pacing, filler words, and delivery using Azure Speech AI.
              </p>
              <div className="flex flex-wrap gap-2 mt-auto">
                <span className="text-xs px-2.5 py-1 bg-cyan-950/50 border border-cyan-500/20 rounded-md text-cyan-300">Pronunciation</span>
                <span className="text-xs px-2.5 py-1 bg-cyan-950/50 border border-cyan-500/20 rounded-md text-cyan-300">Pacing</span>
                <span className="text-xs px-2.5 py-1 bg-cyan-950/50 border border-cyan-500/20 rounded-md text-cyan-300">Fluency</span>
              </div>
              <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-gradient-to-r from-transparent via-cyan-500/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
            </div>
            
            {/* Debate Practice - Green */}
            <div className="group relative overflow-hidden rounded-2xl border border-green-500/20 bg-gradient-to-br from-green-950/30 via-emerald-950/20 to-teal-950/30 backdrop-blur-sm p-7 transition-all duration-500 hover:border-green-500/40 hover:shadow-[0_0_30px_rgba(34,197,94,0.2)] hover:-translate-y-1 flex flex-col h-full">
              <div className="absolute inset-0 bg-gradient-to-br from-green-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
              
              <div className="relative mb-5">
                <div className="absolute inset-0 bg-green-400/20 blur-xl rounded-full scale-150 group-hover:scale-[1.8] transition-transform duration-500"></div>
                <div className="relative w-11 h-11">
                  <Gavel className="absolute inset-0 w-full h-full text-green-400 group-hover:scale-110 transition-transform duration-300" strokeWidth={2} fill="currentColor" fillOpacity="0.12" />
                  <svg viewBox="0 0 24 24" className="absolute inset-0 w-full h-full text-green-300 opacity-50" fill="currentColor" opacity="0.25">
                    <path d="M6 18l6-6 6 6" strokeWidth="1.5" strokeLinecap="round" />
                  </svg>
                </div>
              </div>
              
              <h3 className="text-xl font-bold mb-2.5 bg-gradient-to-r from-green-200 to-emerald-300 bg-clip-text text-transparent">
                Debate Practice
              </h3>
              <p className="text-gray-300 leading-relaxed mb-5 text-sm">
                Practice against AI opponents or join live debate rooms. Perfect for tournament prep.
              </p>
              <div className="flex flex-wrap gap-2 mt-auto">
                <span className="text-xs px-2.5 py-1 bg-green-950/50 border border-green-500/20 rounded-md text-green-300">AI Opponents</span>
                <span className="text-xs px-2.5 py-1 bg-green-950/50 border border-green-500/20 rounded-md text-green-300">Live Rooms</span>
                <span className="text-xs px-2.5 py-1 bg-green-950/50 border border-green-500/20 rounded-md text-green-300">Scoring</span>
              </div>
              <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-gradient-to-r from-transparent via-green-500/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
            </div>
            
            {/* Progress Analytics - Orange */}
            <div className="group relative overflow-hidden rounded-2xl border border-orange-500/20 bg-gradient-to-br from-orange-950/30 via-amber-950/20 to-yellow-950/30 backdrop-blur-sm p-7 transition-all duration-500 hover:border-orange-500/40 hover:shadow-[0_0_30px_rgba(249,115,22,0.2)] hover:-translate-y-1 flex flex-col h-full">
              <div className="absolute inset-0 bg-gradient-to-br from-orange-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
              
              <div className="relative mb-5">
                <div className="absolute inset-0 bg-orange-400/20 blur-xl rounded-full scale-150 group-hover:scale-[1.8] transition-transform duration-500"></div>
                <div className="relative w-11 h-11">
                  <Activity className="absolute inset-0 w-full h-full text-orange-400 group-hover:scale-110 transition-transform duration-300" strokeWidth={2} fill="currentColor" fillOpacity="0.12" />
                  <svg viewBox="0 0 24 24" className="absolute inset-0 w-full h-full text-orange-300 opacity-50" fill="none" stroke="currentColor" strokeWidth="1">
                    <path d="M5 16l2-4 2 2 4-4" strokeLinecap="round" opacity="0.6" />
                  </svg>
                </div>
              </div>
              
              <h3 className="text-xl font-bold mb-2.5 bg-gradient-to-r from-orange-200 to-amber-300 bg-clip-text text-transparent">
                Progress Analytics
              </h3>
              <p className="text-gray-300 leading-relaxed mb-5 text-sm">
                Track your improvement over time with detailed metrics and performance insights.
              </p>
              <div className="flex flex-wrap gap-2 mt-auto">
                <span className="text-xs px-2.5 py-1 bg-orange-950/50 border border-orange-500/20 rounded-md text-orange-300">Charts</span>
                <span className="text-xs px-2.5 py-1 bg-orange-950/50 border border-orange-500/20 rounded-md text-orange-300">History</span>
                <span className="text-xs px-2.5 py-1 bg-orange-950/50 border border-orange-500/20 rounded-md text-orange-300">Goals</span>
              </div>
              <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-gradient-to-r from-transparent via-orange-500/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
            </div>
            
            {/* Evidence Cards - Blue */}
            <div className="group relative overflow-hidden rounded-2xl border border-blue-500/20 bg-gradient-to-br from-blue-950/30 via-indigo-950/20 to-purple-950/30 backdrop-blur-sm p-7 transition-all duration-500 hover:border-blue-500/40 hover:shadow-[0_0_30px_rgba(59,130,246,0.2)] hover:-translate-y-1 flex flex-col h-full">
              <div className="absolute inset-0 bg-gradient-to-br from-blue-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
              
              <div className="relative mb-5">
                <div className="absolute inset-0 bg-blue-400/20 blur-xl rounded-full scale-150 group-hover:scale-[1.8] transition-transform duration-500"></div>
                <div className="relative w-11 h-11">
                  <Layers className="absolute inset-0 w-full h-full text-blue-400 group-hover:scale-110 transition-transform duration-300" strokeWidth={2} fill="currentColor" fillOpacity="0.12" />
                  <svg viewBox="0 0 24 24" className="absolute inset-0 w-full h-full text-blue-300 opacity-40" fill="currentColor" opacity="0.2">
                    <rect x="6" y="4" width="4" height="4" rx="0.5" />
                    <rect x="14" y="4" width="4" height="4" rx="0.5" />
                  </svg>
                </div>
              </div>
              
              <h3 className="text-xl font-bold mb-2.5 bg-gradient-to-r from-blue-200 to-indigo-300 bg-clip-text text-transparent">
                Evidence Cards
              </h3>
              <p className="text-gray-300 leading-relaxed mb-5 text-sm">
                Build and organize your debate evidence. Create cards, cite sources, and access them instantly during practice.
              </p>
              <div className="flex flex-wrap gap-2 mt-auto">
                <span className="text-xs px-2.5 py-1 bg-blue-950/50 border border-blue-500/20 rounded-md text-blue-300">Citations</span>
                <span className="text-xs px-2.5 py-1 bg-blue-950/50 border border-blue-500/20 rounded-md text-blue-300">Organization</span>
                <span className="text-xs px-2.5 py-1 bg-blue-950/50 border border-blue-500/20 rounded-md text-blue-300">Quick Access</span>
              </div>
              <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-gradient-to-r from-transparent via-blue-500/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
            </div>
            
            {/* Team Features - Purple */}
            <div className="group relative overflow-hidden rounded-2xl border border-purple-500/20 bg-gradient-to-br from-purple-950/30 via-pink-950/20 to-fuchsia-950/30 backdrop-blur-sm p-7 transition-all duration-500 hover:border-purple-500/40 hover:shadow-[0_0_30px_rgba(168,85,247,0.2)] hover:-translate-y-1 flex flex-col h-full">
              <div className="absolute inset-0 bg-gradient-to-br from-purple-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
              
              <div className="relative mb-5">
                <div className="absolute inset-0 bg-purple-400/20 blur-xl rounded-full scale-150 group-hover:scale-[1.8] transition-transform duration-500"></div>
                <div className="relative w-11 h-11">
                  <UserCog className="absolute inset-0 w-full h-full text-purple-400 group-hover:scale-110 transition-transform duration-300" strokeWidth={2} fill="currentColor" fillOpacity="0.12" />
                  <svg viewBox="0 0 24 24" className="absolute inset-0 w-full h-full text-purple-300 opacity-50" fill="currentColor" opacity="0.25">
                    <circle cx="9" cy="7" r="1" />
                    <circle cx="15" cy="7" r="1" />
                  </svg>
                </div>
              </div>
              
              <h3 className="text-xl font-bold mb-2.5 bg-gradient-to-r from-purple-200 to-pink-300 bg-clip-text text-transparent">
                Team Features
              </h3>
              <p className="text-gray-300 leading-relaxed mb-5 text-sm">
                Practice with peers, share feedback, and grow together in a collaborative environment.
              </p>
              <div className="flex flex-wrap gap-2 mt-auto">
                <span className="text-xs px-2.5 py-1 bg-purple-950/50 border border-purple-500/20 rounded-md text-purple-300">Collaboration</span>
                <span className="text-xs px-2.5 py-1 bg-purple-950/50 border border-purple-500/20 rounded-md text-purple-300">Feedback</span>
                <span className="text-xs px-2.5 py-1 bg-purple-950/50 border border-purple-500/20 rounded-md text-purple-300">Groups</span>
              </div>
              <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-gradient-to-r from-transparent via-purple-500/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
            </div>
            
            {/* Custom Goals - Pink */}
            <div className="group relative overflow-hidden rounded-2xl border border-pink-500/20 bg-gradient-to-br from-pink-950/30 via-rose-950/20 to-fuchsia-950/30 backdrop-blur-sm p-7 transition-all duration-500 hover:border-pink-500/40 hover:shadow-[0_0_30px_rgba(236,72,153,0.2)] hover:-translate-y-1 flex flex-col h-full">
              <div className="absolute inset-0 bg-gradient-to-br from-pink-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
              
              <div className="relative mb-5">
                <div className="absolute inset-0 bg-pink-400/20 blur-xl rounded-full scale-150 group-hover:scale-[1.8] transition-transform duration-500"></div>
                <div className="relative w-11 h-11">
                  <Flag className="absolute inset-0 w-full h-full text-pink-400 group-hover:scale-110 transition-transform duration-300" strokeWidth={2} fill="currentColor" fillOpacity="0.12" />
                  <svg viewBox="0 0 24 24" className="absolute inset-0 w-full h-full text-pink-300 opacity-50" fill="none" stroke="currentColor" strokeWidth="1">
                    <circle cx="12" cy="12" r="1" fill="currentColor" opacity="0.4" />
                  </svg>
                </div>
              </div>
              
              <h3 className="text-xl font-bold mb-2.5 bg-gradient-to-r from-pink-200 to-rose-300 bg-clip-text text-transparent">
                Custom Goals
              </h3>
              <p className="text-gray-300 leading-relaxed mb-5 text-sm">
                Set personalized practice targets and track your consistency with smart reminders.
              </p>
              <div className="flex flex-wrap gap-2 mt-auto">
                <span className="text-xs px-2.5 py-1 bg-pink-950/50 border border-pink-500/20 rounded-md text-pink-300">Weekly Goals</span>
                <span className="text-xs px-2.5 py-1 bg-pink-950/50 border border-pink-500/20 rounded-md text-pink-300">Reminders</span>
                <span className="text-xs px-2.5 py-1 bg-pink-950/50 border border-pink-500/20 rounded-md text-pink-300">Streaks</span>
              </div>
              <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-gradient-to-r from-transparent via-pink-500/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section className="px-6 py-20 bg-gradient-to-b from-black via-gray-900 to-black relative overflow-hidden">
        {/* Decorative background elements */}
        <div className="absolute inset-0 opacity-5">
          <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-cyan-500 rounded-full blur-3xl"></div>
          <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-purple-500 rounded-full blur-3xl"></div>
        </div>
        
        <div className="max-w-5xl mx-auto relative">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-bold mb-4 bg-gradient-to-r from-cyan-400 via-purple-400 to-cyan-400 bg-clip-text text-transparent">
              How it works
            </h2>
            <p className="text-gray-400 text-lg">Get started in four simple steps</p>
          </div>
          
          <div className="grid md:grid-cols-2 gap-6 lg:gap-8">
            {/* Step 1: Pick a topic */}
            <div className="group relative overflow-hidden rounded-2xl border border-purple-500/20 bg-gradient-to-br from-purple-950/40 via-indigo-950/30 to-blue-950/40 backdrop-blur-sm p-7 transition-all duration-500 hover:border-purple-500/40 hover:shadow-[0_0_30px_rgba(168,85,247,0.25)] hover:-translate-y-1">
              <div className="absolute inset-0 bg-gradient-to-br from-purple-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
              
              <div className="relative flex items-start gap-5">
                <div className="flex-shrink-0">
                  <div className="relative">
                    <div className="absolute inset-0 bg-purple-400/30 blur-xl rounded-full scale-150 group-hover:scale-[1.8] transition-transform duration-500"></div>
                    <div className="relative w-14 h-14 rounded-xl bg-gradient-to-br from-purple-500/20 to-indigo-500/20 border border-purple-500/30 flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
                      <FileText className="w-7 h-7 text-purple-300" strokeWidth={2} fill="currentColor" fillOpacity="0.15" />
                    </div>
                    <div className="absolute -top-1 -right-1 w-6 h-6 rounded-full bg-cyan-400 text-black text-xs font-bold flex items-center justify-center border-2 border-gray-900">
                      1
                    </div>
                  </div>
                </div>
                <div className="flex-1 pt-1">
                  <h3 className="text-xl font-bold mb-2 bg-gradient-to-r from-purple-200 to-cyan-300 bg-clip-text text-transparent">
                    Pick a topic
                  </h3>
                  <p className="text-gray-300 leading-relaxed text-sm">
                    Choose from 200+ practice topics or create your own. From persuasive speeches to policy debates.
                  </p>
                </div>
              </div>
              <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-gradient-to-r from-transparent via-purple-500/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
            </div>
            
            {/* Step 2: Record or speak */}
            <div className="group relative overflow-hidden rounded-2xl border border-cyan-500/20 bg-gradient-to-br from-cyan-950/40 via-blue-950/30 to-teal-950/40 backdrop-blur-sm p-7 transition-all duration-500 hover:border-cyan-500/40 hover:shadow-[0_0_30px_rgba(6,182,212,0.25)] hover:-translate-y-1">
              <div className="absolute inset-0 bg-gradient-to-br from-cyan-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
              
              <div className="relative flex items-start gap-5">
                <div className="flex-shrink-0">
                  <div className="relative">
                    <div className="absolute inset-0 bg-cyan-400/30 blur-xl rounded-full scale-150 group-hover:scale-[1.8] transition-transform duration-500"></div>
                    <div className="relative w-14 h-14 rounded-xl bg-gradient-to-br from-cyan-500/20 to-blue-500/20 border border-cyan-500/30 flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
                      <Radio className="w-7 h-7 text-cyan-300" strokeWidth={2} fill="currentColor" fillOpacity="0.15" />
                    </div>
                    <div className="absolute -top-1 -right-1 w-6 h-6 rounded-full bg-emerald-400 text-black text-xs font-bold flex items-center justify-center border-2 border-gray-900">
                      2
                    </div>
                  </div>
                </div>
                <div className="flex-1 pt-1">
                  <h3 className="text-xl font-bold mb-2 bg-gradient-to-r from-cyan-200 to-teal-300 bg-clip-text text-transparent">
                    Record or speak
                  </h3>
                  <p className="text-gray-300 leading-relaxed text-sm">
                    Record your speech or engage in a live debate. Our AI listens and analyzes in real-time.
                  </p>
                </div>
              </div>
              <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-gradient-to-r from-transparent via-cyan-500/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
            </div>
            
            {/* Step 3: Get feedback & improve */}
            <div className="group relative overflow-hidden rounded-2xl border border-emerald-500/20 bg-gradient-to-br from-emerald-950/40 via-green-950/30 to-teal-950/40 backdrop-blur-sm p-7 transition-all duration-500 hover:border-emerald-500/40 hover:shadow-[0_0_30px_rgba(16,185,129,0.25)] hover:-translate-y-1">
              <div className="absolute inset-0 bg-gradient-to-br from-emerald-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
              
              <div className="relative flex items-start gap-5">
                <div className="flex-shrink-0">
                  <div className="relative">
                    <div className="absolute inset-0 bg-emerald-400/30 blur-xl rounded-full scale-150 group-hover:scale-[1.8] transition-transform duration-500"></div>
                    <div className="relative w-14 h-14 rounded-xl bg-gradient-to-br from-emerald-500/20 to-green-500/20 border border-emerald-500/30 flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
                      <ChartLine className="w-7 h-7 text-emerald-300" strokeWidth={2} fill="currentColor" fillOpacity="0.15" />
                    </div>
                    <div className="absolute -top-1 -right-1 w-6 h-6 rounded-full bg-orange-400 text-black text-xs font-bold flex items-center justify-center border-2 border-gray-900">
                      3
                    </div>
                  </div>
                </div>
                <div className="flex-1 pt-1">
                  <h3 className="text-xl font-bold mb-2 bg-gradient-to-r from-emerald-200 to-green-300 bg-clip-text text-transparent">
                    Get feedback & improve
                  </h3>
                  <p className="text-gray-300 leading-relaxed text-sm">
                    Receive detailed analysis on pronunciation, pacing, content, and more. Track your progress over time.
                  </p>
                </div>
              </div>
              <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-gradient-to-r from-transparent via-emerald-500/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
            </div>
            
            {/* Step 4: Build & access evidence cards */}
            <div className="group relative overflow-hidden rounded-2xl border border-blue-500/20 bg-gradient-to-br from-blue-950/40 via-indigo-950/30 to-purple-950/40 backdrop-blur-sm p-7 transition-all duration-500 hover:border-blue-500/40 hover:shadow-[0_0_30px_rgba(59,130,246,0.25)] hover:-translate-y-1">
              <div className="absolute inset-0 bg-gradient-to-br from-blue-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
              
              <div className="relative flex items-start gap-5">
                <div className="flex-shrink-0">
                  <div className="relative">
                    <div className="absolute inset-0 bg-blue-400/30 blur-xl rounded-full scale-150 group-hover:scale-[1.8] transition-transform duration-500"></div>
                    <div className="relative w-14 h-14 rounded-xl bg-gradient-to-br from-blue-500/20 to-indigo-500/20 border border-blue-500/30 flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
                      <FileStack className="w-7 h-7 text-blue-300" strokeWidth={2} fill="currentColor" fillOpacity="0.15" />
                    </div>
                    <div className="absolute -top-1 -right-1 w-6 h-6 rounded-full bg-pink-400 text-black text-xs font-bold flex items-center justify-center border-2 border-gray-900">
                      4
                    </div>
                  </div>
                </div>
                <div className="flex-1 pt-1">
                  <h3 className="text-xl font-bold mb-2 bg-gradient-to-r from-blue-200 to-indigo-300 bg-clip-text text-transparent">
                    Build & access evidence cards
                  </h3>
                  <p className="text-gray-300 leading-relaxed text-sm">
                    Create organized evidence cards with citations, organize by topic, and access them instantly during practice sessions.
                  </p>
                </div>
              </div>
              <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-gradient-to-r from-transparent via-blue-500/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
            </div>
          </div>
        </div>
      </section>

      {/* Additional Features */}
      <section className="px-6 py-20 relative overflow-hidden">
        {/* Subtle background pattern */}
        <div className="absolute inset-0 opacity-[0.02]">
          <div className="absolute inset-0" style={{
            backgroundImage: `radial-gradient(circle at 2px 2px, white 1px, transparent 0)`,
            backgroundSize: '48px 48px'
          }}></div>
        </div>
        
        <div className="max-w-6xl mx-auto relative">
          <div className="grid md:grid-cols-3 gap-8 mb-8">
            {/* Achievement Card - Gold Gradient */}
            <div className="group relative overflow-hidden rounded-2xl border border-yellow-500/20 bg-gradient-to-br from-yellow-950/30 via-amber-950/20 to-orange-950/30 backdrop-blur-sm p-8 transition-all duration-500 hover:border-yellow-500/40 hover:shadow-[0_0_30px_rgba(234,179,8,0.2)] hover:-translate-y-1">
              {/* Decorative gradient overlay on hover */}
              <div className="absolute inset-0 bg-gradient-to-br from-yellow-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
              
              {/* Icon with glow effect */}
              <div className="relative mb-6">
                <div className="absolute inset-0 bg-yellow-400/20 blur-xl rounded-full scale-150 group-hover:scale-[1.8] transition-transform duration-500"></div>
                {/* Professional Achievement Icon */}
                <div className="relative w-12 h-12">
                  <Award className="absolute inset-0 w-full h-full text-yellow-400 group-hover:scale-110 transition-transform duration-300" strokeWidth={2} fill="currentColor" fillOpacity="0.15" />
                  <svg viewBox="0 0 24 24" className="absolute inset-0 w-full h-full text-yellow-300 opacity-60" fill="none" stroke="currentColor" strokeWidth="1">
                    <circle cx="12" cy="8" r="1.5" fill="currentColor" />
                    <circle cx="8" cy="12" r="1" fill="currentColor" />
                    <circle cx="16" cy="12" r="1" fill="currentColor" />
                  </svg>
                </div>
              </div>
              
              {/* Content */}
              <h3 className="text-2xl font-bold mb-3 bg-gradient-to-r from-yellow-200 to-yellow-400 bg-clip-text text-transparent">
                Track achievements
              </h3>
              <p className="text-gray-300 leading-relaxed">
                Earn badges and celebrate milestones as you improve
              </p>
              
              {/* Subtle bottom accent */}
              <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-transparent via-yellow-500/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
            </div>

            {/* Goals Card - Pink/Orange Gradient */}
            <div className="group relative overflow-hidden rounded-2xl border border-pink-500/20 bg-gradient-to-br from-pink-950/30 via-rose-950/20 to-fuchsia-950/30 backdrop-blur-sm p-8 transition-all duration-500 hover:border-pink-500/40 hover:shadow-[0_0_30px_rgba(236,72,153,0.2)] hover:-translate-y-1">
              {/* Decorative gradient overlay on hover */}
              <div className="absolute inset-0 bg-gradient-to-br from-pink-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
              
              {/* Icon with glow effect */}
              <div className="relative mb-6">
                <div className="absolute inset-0 bg-pink-400/20 blur-xl rounded-full scale-150 group-hover:scale-[1.8] transition-transform duration-500"></div>
                {/* Professional Goals Icon */}
                <div className="relative w-12 h-12">
                  <TrendingUp className="absolute inset-0 w-full h-full text-pink-400 group-hover:scale-110 transition-transform duration-300" strokeWidth={2.5} />
                  <svg viewBox="0 0 24 24" className="absolute inset-0 w-full h-full text-pink-300 opacity-50" fill="none" stroke="currentColor" strokeWidth="1">
                    <path d="M4 16l2-4 2 2 4-4" strokeLinecap="round" />
                    <circle cx="4" cy="16" r="0.5" fill="currentColor" />
                    <circle cx="8" cy="14" r="0.5" fill="currentColor" />
                    <circle cx="12" cy="10" r="0.5" fill="currentColor" />
                  </svg>
                </div>
              </div>
              
              {/* Content */}
              <h3 className="text-2xl font-bold mb-3 bg-gradient-to-r from-pink-200 to-rose-300 bg-clip-text text-transparent">
                Set goals
              </h3>
              <p className="text-gray-300 leading-relaxed">
                Create custom practice targets and stay consistent
              </p>
              
              {/* Subtle bottom accent */}
              <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-transparent via-pink-500/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
        </div>

            {/* AI Insights Card - Cyan/Blue Gradient */}
            <div className="group relative overflow-hidden rounded-2xl border border-cyan-500/20 bg-gradient-to-br from-cyan-950/30 via-blue-950/20 to-teal-950/30 backdrop-blur-sm p-8 transition-all duration-500 hover:border-cyan-500/40 hover:shadow-[0_0_30px_rgba(6,182,212,0.2)] hover:-translate-y-1">
              {/* Decorative gradient overlay on hover */}
              <div className="absolute inset-0 bg-gradient-to-br from-cyan-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
              
              {/* Icon with glow effect */}
              <div className="relative mb-6">
                <div className="absolute inset-0 bg-cyan-400/20 blur-xl rounded-full scale-150 group-hover:scale-[1.8] transition-transform duration-500"></div>
                {/* Professional AI Insights Icon */}
                <div className="relative w-12 h-12">
                  <Brain className="absolute inset-0 w-full h-full text-cyan-400 group-hover:scale-110 transition-transform duration-300" strokeWidth={2.5} fill="currentColor" fillOpacity="0.12" />
                  <svg viewBox="0 0 24 24" className="absolute inset-0 w-full h-full text-cyan-300 opacity-40" fill="currentColor" opacity="0.3">
                    <circle cx="9" cy="9" r="1" />
                    <circle cx="15" cy="9" r="1" />
                    <circle cx="12" cy="15" r="1" />
                  </svg>
        </div>
              </div>
              
              {/* Content */}
              <h3 className="text-2xl font-bold mb-3 bg-gradient-to-r from-cyan-200 to-cyan-400 bg-clip-text text-transparent">
                AI-powered insights
              </h3>
              <p className="text-gray-300 leading-relaxed">
                Get smart recommendations based on your performance
              </p>
              
              {/* Subtle bottom accent */}
              <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-transparent via-cyan-500/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="px-6 py-24 bg-gradient-to-br from-cyan-900/20 to-green-900/20">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-4xl md:text-5xl font-bold mb-6 bg-gradient-to-r from-cyan-400 via-green-400 to-teal-400 bg-clip-text text-transparent">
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
