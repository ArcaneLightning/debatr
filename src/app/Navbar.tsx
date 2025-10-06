'use client';

import { useAuth } from '../contexts/AuthContext';
import { useRouter } from 'next/navigation';
import FaviconLogo from '../components/FaviconLogo';

export default function Navbar() {
  const { user, signOut } = useAuth();
  const router = useRouter();

  const handleSignOut = async () => {
    await signOut();
    router.push('/');
  };

  return (
    <nav className="flex items-center justify-between px-8 py-6 border-b border-white/10 sticky top-0 z-50 bg-black/80 backdrop-blur-md animate-fade-in-down">
      <div className="flex items-center gap-3">
        <div className="relative">
          <div className="w-16 h-16 rounded-xl flex items-center justify-center shadow-lg relative overflow-hidden">
            <FaviconLogo className="w-16 h-16" />
          </div>
        </div>
        <a href="/" className="text-2xl font-extrabold tracking-tight bg-gradient-to-r from-cyan-400 to-green-400 bg-clip-text text-transparent hover:opacity-80 transition">ForensIQ</a>
      </div>
      
      {user ? (
        <>
          <ul className="hidden md:flex gap-8 text-sm font-medium">
            <li><a href="/dashboard" className="hover:text-cyan-400 transition">Dashboard</a></li>
            <li><a href="/practice" className="hover:text-cyan-400 transition">Practice</a></li>
            <li><a href="/debate" className="hover:text-cyan-400 transition">Debate</a></li>
            <li><a href="/analytics" className="hover:text-cyan-400 transition">Analytics</a></li>
            <li><a href="/profile" className="hover:text-cyan-400 transition">Profile</a></li>
            <li><a href="/evidence" className="hover:text-cyan-400 transition">Evidence</a></li>
          </ul>
          <div className="flex items-center gap-4">
            <span className="text-sm text-gray-400 hidden md:block">
              Welcome, {(() => {
                const fullName = user.user_metadata?.full_name;
                if (fullName) {
                  return fullName.split(' ').map((name: string) => 
                    name.charAt(0).toUpperCase() + name.slice(1).toLowerCase()
                  ).join(' ');
                }
                const emailName = user.email?.split('@')[0];
                if (emailName) {
                  return emailName.charAt(0).toUpperCase() + emailName.slice(1).toLowerCase();
                }
                return 'User';
              })()}
            </span>
            <button
              onClick={handleSignOut}
              className="border border-white/30 text-white font-bold px-5 py-2 rounded-full hover:bg-white/10 transition"
            >
              Sign Out
            </button>
          </div>
        </>
      ) : (
        <div className="flex items-center gap-4">
          <a href="/signup" className="group bg-gradient-to-r from-cyan-600 to-green-600 text-black font-bold px-5 py-2 rounded-full shadow hover:scale-105 transition overflow-hidden relative">
            <span className="relative z-10">Get Started</span>
            <span className="shimmer absolute inset-0"></span>
          </a>
          <a href="/signin" className="border border-white/30 text-white font-bold px-5 py-2 rounded-full hover:bg-white/10 transition">Sign In</a>
        </div>
      )}
    </nav>
  );
} 