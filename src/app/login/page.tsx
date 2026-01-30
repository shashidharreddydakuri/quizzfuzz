'use client';

import { createClient } from '@/lib/supabase';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Loader2, Sparkles, Mail, Lock, ArrowRight } from 'lucide-react';
import Link from 'next/link';

export default function LoginPage() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState('');
    const [isSignUp, setIsSignUp] = useState(false);
    const router = useRouter();
    const supabase = createClient();

    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setMessage('');

        const { error } = await supabase.auth.signInWithPassword({
            email,
            password,
        });

        if (error) {
            setMessage(error.message);
            setLoading(false);
        } else {
            router.push('/dashboard');
            router.refresh();
        }
    };

    const handleSignUp = async () => {
        setLoading(true);
        setMessage('');

        const { error } = await supabase.auth.signUp({
            email,
            password,
        });

        if (error) {
            setMessage(error.message);
        } else {
            setMessage('✨ Check your email for the confirmation link!');
        }
        setLoading(false);
    };

    return (
        <div className="bg-game min-h-screen flex items-center justify-center p-6 relative overflow-hidden">
            {/* Decorations */}
            <div className="absolute top-20 left-20 w-40 h-40 bg-violet-500/10 rounded-full blur-3xl" />
            <div className="absolute bottom-20 right-20 w-60 h-60 bg-blue-500/10 rounded-full blur-3xl" />

            <div className="card-glass p-10 w-full max-w-md relative z-10">
                {/* Header */}
                <div className="text-center mb-8">
                    <Link href="/" className="inline-flex items-center gap-2 mb-6">
                        <Sparkles className="w-6 h-6 text-violet-400" />
                        <span className="text-2xl font-black text-white">PGHoot</span>
                    </Link>
                    <h2 className="text-3xl font-bold text-white mb-2">
                        {isSignUp ? 'Create Account' : 'Welcome Back'}
                    </h2>
                    <p className="text-white/50">
                        {isSignUp ? 'Start creating amazing quizzes' : 'Sign in to manage your quizzes'}
                    </p>
                </div>

                <form className="space-y-5" onSubmit={handleLogin}>
                    {/* Email */}
                    <div className="relative">
                        <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-white/40" />
                        <input
                            type="email"
                            required
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            className="input-game w-full pl-12"
                            placeholder="Email address"
                        />
                    </div>

                    {/* Password */}
                    <div className="relative">
                        <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-white/40" />
                        <input
                            type="password"
                            required
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            className="input-game w-full pl-12"
                            placeholder="Password"
                        />
                    </div>

                    {/* Message */}
                    {message && (
                        <div className={`text-sm text-center font-medium p-3 rounded-lg ${message.includes('✨')
                                ? 'bg-green-500/10 text-green-400 border border-green-500/20'
                                : 'bg-red-500/10 text-red-400 border border-red-500/20'
                            }`}>
                            {message}
                        </div>
                    )}

                    {/* Buttons */}
                    <div className="space-y-3 pt-2">
                        {isSignUp ? (
                            <button
                                type="button"
                                onClick={handleSignUp}
                                disabled={loading}
                                className="btn-glow w-full text-lg flex items-center justify-center gap-2"
                            >
                                {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : (
                                    <>
                                        Create Account
                                        <ArrowRight className="w-5 h-5" />
                                    </>
                                )}
                            </button>
                        ) : (
                            <button
                                type="submit"
                                disabled={loading}
                                className="btn-glow w-full text-lg flex items-center justify-center gap-2"
                            >
                                {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : (
                                    <>
                                        Sign In
                                        <ArrowRight className="w-5 h-5" />
                                    </>
                                )}
                            </button>
                        )}
                    </div>
                </form>

                {/* Toggle */}
                <div className="mt-8 text-center">
                    <button
                        onClick={() => {
                            setIsSignUp(!isSignUp);
                            setMessage('');
                        }}
                        className="text-white/50 hover:text-white text-sm font-medium transition-colors"
                    >
                        {isSignUp ? 'Already have an account? Sign In' : "Don't have an account? Sign Up"}
                    </button>
                </div>
            </div>
        </div>
    );
}
