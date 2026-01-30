'use client';

import { createClient } from '@/lib/supabase';
import { useEffect, useState } from 'react';
import { Plus, Play, Edit, Trash2, Loader2, LogOut, Gamepad2, Sparkles, LayoutGrid } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { createSession } from '@/app/actions/game';

type QuizListItem = {
    id: string;
    title: string;
    created_at: string;
    questions?: { count: number }[];
};

export default function DashboardPage() {
    const [quizzes, setQuizzes] = useState<QuizListItem[]>([]);
    const [loading, setLoading] = useState(true);
    const [creatingGameId, setCreatingGameId] = useState<string | null>(null);
    const router = useRouter();
    const supabase = createClient();

    useEffect(() => {
        const fetchQuizzes = async () => {
            const { data: { user } } = await supabase.auth.getUser();
            if (!user) {
                router.push('/login');
                return;
            }

            const { data, error } = await supabase
                .from('kahoots')
                .select('*, questions(count)')
                .order('created_at', { ascending: false });

            if (data) setQuizzes(data);
            setLoading(false);
        };
        fetchQuizzes();
    }, [router, supabase]);

    const handlePlay = async (quizId: string) => {
        setCreatingGameId(quizId);
        const result = await createSession(quizId);

        if (result?.error) {
            alert(result.error);
            setCreatingGameId(null);
        }
    };

    const handleDelete = async (id: string) => {
        if (!confirm('Are you sure you want to delete this quiz?')) return;

        const { error } = await supabase.from('kahoots').delete().eq('id', id);
        if (!error) {
            setQuizzes(prev => prev.filter(q => q.id !== id));
        } else {
            alert('Failed to delete');
        }
    }

    if (loading) {
        return (
            <div className="bg-game min-h-screen flex items-center justify-center">
                <Loader2 className="w-10 h-10 text-violet-400 animate-spin" />
            </div>
        )
    }

    return (
        <div className="bg-game min-h-screen">
            {/* Header */}
            <nav className="border-b border-white/10 backdrop-blur-lg bg-black/20 sticky top-0 z-50">
                <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
                    <Link href="/" className="flex items-center gap-2">
                        <Gamepad2 className="w-6 h-6 text-violet-400" />
                        <span className="font-black text-xl text-white">PGHoot</span>
                    </Link>
                    <button
                        onClick={() => supabase.auth.signOut().then(() => router.push('/'))}
                        className="text-white/60 hover:text-white flex items-center gap-2 font-medium text-sm transition-colors"
                    >
                        <LogOut className="w-4 h-4" /> Sign Out
                    </button>
                </div>
            </nav>

            <main className="max-w-7xl mx-auto px-6 py-10">
                {/* Header Section */}
                <div className="flex items-center justify-between mb-10">
                    <div>
                        <h1 className="text-4xl font-black text-white mb-2 flex items-center gap-3">
                            <LayoutGrid className="w-8 h-8 text-violet-400" />
                            My Quizzes
                        </h1>
                        <p className="text-white/50">Create, manage, and host your quiz games</p>
                    </div>
                    <Link
                        href="/builder"
                        className="btn-glow flex items-center gap-2"
                    >
                        <Sparkles className="w-5 h-5" />
                        Create Quiz
                    </Link>
                </div>

                {/* Quizzes Grid */}
                {quizzes.length === 0 ? (
                    <div className="card-glass p-16 text-center">
                        <div className="w-20 h-20 mx-auto mb-6 rounded-2xl bg-violet-500/10 flex items-center justify-center">
                            <Sparkles className="w-10 h-10 text-violet-400" />
                        </div>
                        <h3 className="text-2xl font-bold text-white mb-2">No quizzes yet</h3>
                        <p className="text-white/50 mb-8">Create your first quiz and start hosting games!</p>
                        <Link href="/builder" className="btn-glow inline-flex items-center gap-2">
                            <Plus className="w-5 h-5" />
                            Create Your First Quiz
                        </Link>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {quizzes.map((quiz, index) => (
                            <div
                                key={quiz.id}
                                className="card-glass overflow-hidden group hover:border-violet-500/50 transition-all duration-300 animate-slide-up"
                                style={{ animationDelay: `${index * 50}ms` }}
                            >
                                {/* Card Header */}
                                <div className="h-32 bg-gradient-to-br from-violet-600/20 via-violet-500/10 to-transparent flex items-center justify-center relative overflow-hidden">
                                    <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_30%,rgba(139,92,246,0.3),transparent_50%)] group-hover:scale-110 transition-transform duration-500" />
                                    <span className="text-6xl relative z-10">🎯</span>
                                </div>

                                {/* Card Body */}
                                <div className="p-6">
                                    <h3 className="font-bold text-xl text-white mb-1 group-hover:text-violet-300 transition-colors line-clamp-1">
                                        {quiz.title}
                                    </h3>
                                    <p className="text-white/40 text-sm mb-6">
                                        Created {new Date(quiz.created_at).toLocaleDateString()}
                                    </p>

                                    {/* Actions */}
                                    <div className="flex items-center gap-2">
                                        <button
                                            onClick={() => handlePlay(quiz.id)}
                                            disabled={!!creatingGameId}
                                            className="flex-1 bg-violet-600 hover:bg-violet-500 disabled:opacity-50 text-white py-3 rounded-xl font-bold flex items-center justify-center gap-2 transition-all"
                                        >
                                            {creatingGameId === quiz.id ? (
                                                <Loader2 className="w-4 h-4 animate-spin" />
                                            ) : (
                                                <Play className="w-4 h-4 fill-current" />
                                            )}
                                            Host
                                        </button>
                                        <Link
                                            href={`/builder?id=${quiz.id}`}
                                            className="p-3 bg-white/5 hover:bg-white/10 rounded-xl text-white/60 hover:text-white transition-all"
                                        >
                                            <Edit className="w-5 h-5" />
                                        </Link>
                                        <button
                                            onClick={() => handleDelete(quiz.id)}
                                            className="p-3 bg-white/5 hover:bg-red-500/20 rounded-xl text-white/60 hover:text-red-400 transition-all"
                                        >
                                            <Trash2 className="w-5 h-5" />
                                        </button>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </main>
        </div>
    );
}
