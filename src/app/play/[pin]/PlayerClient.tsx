'use client';

import { useGameSession } from '@/hooks/useGameSession';
import { submitAnswer } from '@/app/actions/player';
import { getGameQuestions } from '@/app/actions/game-data';
import { Question } from '@/types/game';
import { Loader2, CheckCircle2, XCircle, Trophy, Sparkles } from 'lucide-react';
import { useState, useEffect } from 'react';

interface PlayerClientProps {
    sessionId: string;
    playerId: string;
}

export default function PlayerClient({ sessionId, playerId }: PlayerClientProps) {
    const { session, players } = useGameSession(sessionId);
    const [questions, setQuestions] = useState<Question[]>([]);
    const [hasAnswered, setHasAnswered] = useState(false);
    const [score, setScore] = useState(0);
    const [lastResult, setLastResult] = useState<{ isCorrect: boolean; points: number; isPoll?: boolean } | null>(null);

    // Fetch Questions
    useEffect(() => {
        if (session?.kahoot_id && questions.length === 0) {
            getGameQuestions(session.kahoot_id).then(setQuestions);
        }
    }, [session?.kahoot_id, questions.length]);

    // Reset state on new question
    useEffect(() => {
        setHasAnswered(false);
    }, [session?.current_question]);

    if (!session) {
        return (
            <div className="bg-game min-h-screen flex items-center justify-center">
                <Loader2 className="w-10 h-10 text-violet-400 animate-spin" />
                <span className="ml-3 text-white/60 font-medium">Connecting...</span>
            </div>
        );
    }

    // LOBBY STATE
    if (session.status === 'lobby') {
        return (
            <div className="bg-game min-h-screen flex flex-col items-center justify-center p-6 text-center relative overflow-hidden">
                {/* Background decorations */}
                <div className="absolute top-10 left-10 w-40 h-40 bg-violet-500/20 rounded-full blur-3xl" />
                <div className="absolute bottom-10 right-10 w-60 h-60 bg-blue-500/20 rounded-full blur-3xl" />

                <div className="relative z-10">
                    <div className="w-24 h-24 mx-auto mb-6 rounded-full bg-gradient-to-br from-green-400 to-emerald-500 flex items-center justify-center animate-bounce">
                        <CheckCircle2 className="w-12 h-12 text-white" />
                    </div>
                    <h1 className="text-5xl font-black text-white mb-4">You're in!</h1>
                    <p className="text-xl text-white/60 font-medium">See your name on the screen?</p>
                    <div className="mt-10 flex items-center gap-2 text-violet-400 font-bold uppercase tracking-widest text-sm pulse-gentle">
                        <Loader2 className="w-4 h-4 animate-spin" />
                        Waiting for host to start
                    </div>
                </div>
            </div>
        );
    }

    // PLAYING STATE
    if (session.status === 'playing') {
        const currentQ = questions[session.current_question || 0];
        const isPoll = currentQ?.type === 'poll';

        if (!currentQ) {
            return (
                <div className="bg-game min-h-screen flex items-center justify-center">
                    <Loader2 className="w-10 h-10 text-violet-400 animate-spin" />
                </div>
            )
        }

        if (hasAnswered) {
            return (
                <div className="bg-game min-h-screen flex flex-col items-center justify-center p-6 text-center">
                    <div className="w-24 h-24 rounded-full bg-green-500/20 flex items-center justify-center mb-6 score-pop">
                        <CheckCircle2 className="w-14 h-14 text-green-400" />
                    </div>
                    <h2 className="text-3xl font-bold text-white mb-2">Answer Submitted!</h2>
                    <p className="text-white/50 flex items-center gap-2">
                        <Loader2 className="w-4 h-4 animate-spin" />
                        Waiting for next question...
                    </p>
                </div>
            );
        }

        const handleAnswer = async (optionId: string) => {
            if (hasAnswered) return;
            setHasAnswered(true);

            const result = await submitAnswer(sessionId, playerId, currentQ.id, optionId, 0);

            if (result.success) {
                setLastResult({
                    isCorrect: result.isCorrect || false,
                    points: result.points || 0,
                    isPoll: result.isPoll || false
                });
            }
        };

        const answerColors = [
            'btn-answer-red',
            'btn-answer-blue',
            'btn-answer-yellow',
            'btn-answer-green'
        ];
        const shapes = ['▲', '◆', '●', '■'];

        return (
            <div className="bg-game min-h-screen flex flex-col">
                {/* Header */}
                <div className="h-14 flex items-center justify-center bg-black/40 backdrop-blur-lg text-white/60 font-bold text-sm border-b border-white/10">
                    {isPoll ? 'Cast your vote' : `Question ${(session.current_question || 0) + 1}`}
                </div>

                {/* Answer Buttons */}
                <div className="flex-1 grid grid-cols-2 gap-4 p-4">
                    {currentQ.options.map((opt, idx) => (
                        <button
                            key={opt.id}
                            onClick={() => handleAnswer(opt.id)}
                            className={`${answerColors[idx % 4]} rounded-2xl flex flex-col items-center justify-center gap-3 shadow-xl active:scale-95 transition-transform`}
                        >
                            <span className="text-6xl text-white drop-shadow-lg">{shapes[idx % 4]}</span>
                            <span className="text-white font-bold text-lg px-4 text-center">{opt.text}</span>
                        </button>
                    ))}
                </div>
            </div>
        );
    }

    // LEADERBOARD STATE
    if (session.status === 'leaderboard') {
        const isPoll = lastResult?.isPoll || false;
        const isCorrect = lastResult?.isCorrect;
        const pts = lastResult?.points || 0;

        // Poll leaderboard view
        if (isPoll) {
            return (
                <div className="min-h-screen flex flex-col items-center justify-center text-white p-6 text-center bg-gradient-to-br from-violet-600 to-purple-700">
                    <div className="bg-white/20 backdrop-blur p-8 rounded-full mb-8 score-pop">
                        <CheckCircle2 className="w-20 h-20" />
                    </div>
                    <h2 className="text-4xl font-black mb-2 uppercase tracking-wider">
                        Vote Recorded!
                    </h2>
                    <p className="text-lg opacity-80 mt-4">
                        Thanks for voting!
                    </p>

                    <div className="mt-12 card-glass px-8 py-6">
                        <div className="text-sm font-bold uppercase tracking-widest opacity-70 mb-2">Your Rank</div>
                        <div className="text-4xl font-black">
                            #{players.sort((a, b) => b.score - a.score).findIndex(p => p.id === playerId) + 1}
                        </div>
                    </div>

                    <p className="mt-auto pt-8 text-lg opacity-80 font-medium flex items-center gap-2">
                        <Trophy className="w-5 h-5" />
                        See the poll results on the host screen!
                    </p>
                </div>
            );
        }

        // Quiz leaderboard view
        return (
            <div className={`min-h-screen flex flex-col items-center justify-center text-white p-6 text-center ${isCorrect ? 'bg-gradient-to-br from-green-600 to-emerald-700' : 'bg-gradient-to-br from-red-600 to-rose-700'}`}>
                <div className="bg-white/20 backdrop-blur p-8 rounded-full mb-8 score-pop">
                    {isCorrect ? <CheckCircle2 className="w-20 h-20" /> : <XCircle className="w-20 h-20" />}
                </div>
                <h2 className="text-4xl font-black mb-2 uppercase tracking-wider">
                    {isCorrect ? 'Correct!' : 'Incorrect'}
                </h2>

                {isCorrect && (
                    <div className="bg-black/20 px-6 py-3 rounded-full font-mono font-bold text-2xl mt-4 score-pop" style={{ animationDelay: '0.2s' }}>
                        +{pts}
                    </div>
                )}

                <div className="mt-12 card-glass px-8 py-6">
                    <div className="text-sm font-bold uppercase tracking-widest opacity-70 mb-2">Your Rank</div>
                    <div className="text-4xl font-black">
                        #{players.sort((a, b) => b.score - a.score).findIndex(p => p.id === playerId) + 1}
                    </div>
                </div>

                <p className="mt-auto pt-8 text-lg opacity-80 font-medium flex items-center gap-2">
                    <Trophy className="w-5 h-5" />
                    Look at the host screen for leaderboard!
                </p>
            </div>
        )
    }

    // FINISHED STATE
    if (session.status === 'finished') {
        const sorted = [...players].sort((a, b) => b.score - a.score);
        const rank = sorted.findIndex(p => p.id === playerId) + 1;
        const finalScore = sorted.find(p => p.id === playerId)?.score || score;

        const getRankSuffix = (r: number) => {
            if (r === 1) return 'st';
            if (r === 2) return 'nd';
            if (r === 3) return 'rd';
            return 'th';
        };

        return (
            <div className="bg-game min-h-screen flex flex-col items-center justify-center p-6 text-center relative overflow-hidden">
                {/* Background decorations */}
                <div className="absolute top-20 left-10 w-40 h-40 bg-violet-500/20 rounded-full blur-3xl" />
                <div className="absolute bottom-20 right-10 w-60 h-60 bg-yellow-500/20 rounded-full blur-3xl" />

                <div className="relative z-10">
                    <Sparkles className="w-12 h-12 text-yellow-400 mx-auto mb-4" />
                    <h1 className="text-4xl font-black bg-gradient-to-r from-violet-400 via-fuchsia-400 to-pink-400 bg-clip-text text-transparent mb-8">
                        Game Over!
                    </h1>

                    <div className="card-glass p-8 w-full max-w-sm">
                        <div className="text-white/50 uppercase text-sm font-bold tracking-widest mb-3">You placed</div>
                        <div className="text-7xl font-black text-white mb-2">
                            {rank}<sup className="text-3xl">{getRankSuffix(rank)}</sup>
                        </div>
                        <div className="text-2xl font-bold text-violet-400">{finalScore.toLocaleString()} pts</div>
                    </div>

                    {rank <= 3 && (
                        <div className="mt-6 text-yellow-400 font-bold text-lg flex items-center gap-2 justify-center">
                            <Trophy className="w-5 h-5" />
                            Podium finish! 🎉
                        </div>
                    )}
                </div>
            </div>
        )
    }

    return (
        <div className="bg-game min-h-screen flex items-center justify-center text-white">
            Game Over
        </div>
    );
}
