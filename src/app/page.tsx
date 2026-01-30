'use client';

import { joinSession } from '@/app/actions/player';
import { useState, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Gamepad2, Loader2, Sparkles, Users, Zap } from 'lucide-react';
import Link from 'next/link';

function JoinContent() {
  const searchParams = useSearchParams();
  const initialPin = searchParams?.get('pin') || '';

  const [pin, setPin] = useState(initialPin);
  const [nickname, setNickname] = useState('');
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleJoin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pin || !nickname) return;
    setLoading(true);

    const result = await joinSession(pin, nickname);
    if (result?.error) {
      alert(result.error);
      setLoading(false);
    }
  };

  return (
    <form className="flex flex-col gap-5" onSubmit={handleJoin}>
      <div className="space-y-4">
        <input
          type="text"
          placeholder="Game PIN"
          value={pin}
          onChange={(e) => setPin(e.target.value.toUpperCase())}
          className="input-game w-full text-center text-3xl tracking-[0.3em] uppercase"
          maxLength={6}
          required
        />
        <input
          type="text"
          placeholder="Your Nickname"
          value={nickname}
          onChange={(e) => setNickname(e.target.value)}
          className="input-game w-full text-center"
          maxLength={15}
          required
        />
      </div>
      <button
        type="submit"
        disabled={loading}
        className="btn-glow w-full text-lg flex items-center justify-center gap-3"
      >
        {loading ? (
          <Loader2 className="w-5 h-5 animate-spin" />
        ) : (
          <>
            <Zap className="w-5 h-5" />
            Enter Game
          </>
        )}
      </button>
    </form>
  );
}

export default function Home() {
  return (
    <div className="bg-game min-h-screen relative overflow-hidden">
      {/* Floating Decorations */}
      <div className="absolute top-20 left-10 w-20 h-20 bg-violet-500/10 rounded-full blur-2xl" />
      <div className="absolute bottom-40 right-20 w-32 h-32 bg-blue-500/10 rounded-full blur-3xl" />
      <div className="absolute top-1/3 right-1/4 w-16 h-16 bg-green-500/10 rounded-full blur-2xl" />

      {/* Top Nav */}
      <nav className="absolute top-0 left-0 right-0 p-6 flex items-center justify-between z-10">
        <div className="flex items-center gap-2 text-white/80">
          <Gamepad2 className="w-5 h-5" />
          <span className="font-bold text-sm">PGHoot</span>
        </div>
        <div className="flex items-center gap-6">
          <Link
            href="/dashboard"
            className="text-white/60 hover:text-white font-semibold text-sm transition-colors flex items-center gap-2"
          >
            <Users className="w-4 h-4" />
            Dashboard
          </Link>
          <Link
            href="/login"
            className="bg-white/10 hover:bg-white/20 backdrop-blur px-4 py-2 rounded-lg text-white text-sm font-semibold transition-all"
          >
            Sign In
          </Link>
        </div>
      </nav>

      {/* Main Content */}
      <main className="flex flex-col items-center justify-center min-h-screen p-6">
        <div className="text-center mb-10 space-y-4">
          {/* Logo */}
          <div className="relative inline-block">
            <h1 className="text-7xl font-black tracking-tighter bg-gradient-to-br from-white via-violet-200 to-violet-400 bg-clip-text text-transparent">
              PGHoot
            </h1>
            <Sparkles className="absolute -top-2 -right-6 w-8 h-8 text-yellow-400 animate-pulse" />
          </div>
          <p className="text-xl text-white/60 font-medium">
            Real-time Quiz Gaming Platform
          </p>
        </div>

        {/* Join Card */}
        <div className="card-glass p-8 w-full max-w-md">
          <div className="text-center mb-6">
            <h2 className="text-2xl font-bold text-white mb-2">Join a Game</h2>
            <p className="text-white/50 text-sm">Enter the PIN shown on host's screen</p>
          </div>

          <Suspense fallback={
            <div className="flex justify-center py-8">
              <Loader2 className="w-8 h-8 text-violet-400 animate-spin" />
            </div>
          }>
            <JoinContent />
          </Suspense>
        </div>

        {/* Create Quiz Link */}
        <div className="mt-8 text-center">
          <p className="text-white/40 text-sm mb-3">Want to host your own quiz?</p>
          <Link
            href="/builder"
            className="inline-flex items-center gap-2 text-violet-400 hover:text-violet-300 font-semibold transition-colors group"
          >
            <Sparkles className="w-4 h-4 group-hover:rotate-12 transition-transform" />
            Create a Quiz
          </Link>
        </div>
      </main>

      {/* Footer */}
      <footer className="absolute bottom-4 left-0 right-0 text-center">
        <p className="text-white/30 text-xs">Powered by Next.js & Supabase</p>
      </footer>
    </div>
  );
}
