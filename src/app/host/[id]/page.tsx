'use client';

import { useGameSession } from '@/hooks/useGameSession';
import { Copy, Users, Play, Loader2, Gamepad2, ChevronRight, Trophy, BarChart3, Sparkles } from 'lucide-react';
import { useParams, useRouter } from 'next/navigation';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import QRCode from "react-qr-code";
import { startGame, nextQuestion, goToLeaderboard, goToFinalResults } from '@/app/actions/game-flow';
import { getGameQuestions, getPollResults } from '@/app/actions/game-data';
import { Question } from '@/types/game';
import { clsx } from "clsx";

export default function HostLobbyPage() {
    const params = useParams();
    const router = useRouter();
    const sessionId = params.id as string;
    const { session, players } = useGameSession(sessionId);
    const [isStarting, setIsStarting] = useState(false);
    const [joinUrl, setJoinUrl] = useState('');
    const [questions, setQuestions] = useState<Question[]>([]);
    const [copied, setCopied] = useState(false);

    // Timer State
    const [timeLeft, setTimeLeft] = useState<number | null>(null);

    // Poll Results State
    const [pollResults, setPollResults] = useState<Record<string, number>>({});

    useEffect(() => {
        if (typeof window !== 'undefined' && session) {
            setJoinUrl(`${window.location.origin}/?pin=${session?.pin}`);

            if (session.kahoot_id && questions.length === 0) {
                getGameQuestions(session.kahoot_id).then(setQuestions);
            }
        }
    }, [session, questions.length]);

    // Timer Logic
    useEffect(() => {
        if (session?.status === 'playing' && questions.length > 0) {
            const currentQ = questions[session.current_question || 0];
            if (timeLeft === null && currentQ) {
                setTimeLeft(currentQ.time_limit || 20);
            }
        } else {
            setTimeLeft(null);
        }
    }, [session?.status, session?.current_question, questions, timeLeft]);

    useEffect(() => {
        if (timeLeft === null) return;

        if (timeLeft === 0) {
            if (session?.id && session.status === 'playing') {
                goToLeaderboard(session.id);
            }
            return;
        }

        const timer = setInterval(() => {
            setTimeLeft(prev => (prev !== null && prev > 0) ? prev - 1 : 0);
        }, 1000);

        return () => clearInterval(timer);
    }, [timeLeft, session?.id, session?.status]);

    // Fetch poll results when entering leaderboard for a poll question
    useEffect(() => {
        if (session?.status === 'leaderboard' && questions.length > 0) {
            const currentQ = questions[session.current_question || 0];
            if (currentQ?.type === 'poll') {
                getPollResults(currentQ.id).then(setPollResults);
            } else {
                setPollResults({});
            }
        }
    }, [session?.status, session?.current_question, questions]);


    if (!session) {
        return (
            <div className="bg-game min-h-screen flex items-center justify-center">
                <Loader2 className="w-10 h-10 text-violet-400 animate-spin" />
            </div>
        );
    }

    const copyPin = () => {
        navigator.clipboard.writeText(session.pin);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    const handleStartGame = async () => {
        setIsStarting(true);
        const result = await startGame(session.id);
        if (result.error) {
            alert(result.error);
        }
        setIsStarting(false);
    }

    const handleNextQuestion = async () => {
        if (!session) return;
        const nextIdx = (session.current_question || 0) + 1;
        if (nextIdx < questions.length) {
            await nextQuestion(session.id, nextIdx);
            setTimeLeft(null);
        } else {
            // Show final results instead of going to dashboard
            await goToFinalResults(session.id);
        }
    };

    const handleFinishGame = () => {
        router.push('/dashboard');
    };

    const handleSkipToLeaderboard = async () => {
        if (session?.id) {
            await goToLeaderboard(session.id);
        }
    }

    // RENDER: Playing State
    if (session.status === 'playing') {
        const currentQ = questions[session.current_question || 0];

        if (!currentQ) {
            return (
                <div className="bg-game min-h-screen flex items-center justify-center">
                    <Loader2 className="w-10 h-10 text-violet-400 animate-spin" />
                </div>
            );
        }

        const answerColors = [
            'btn-answer-red',
            'btn-answer-blue',
            'btn-answer-yellow',
            'btn-answer-green'
        ];
        const shapes = ['▲', '◆', '●', '■'];

        return (
            <div className="bg-game min-h-screen flex flex-col">
                {/* Top Bar */}
                <div className="h-16 flex items-center justify-between px-8 bg-black/40 backdrop-blur-lg border-b border-white/10">
                    <div className="flex items-center gap-4">
                        <Gamepad2 className="w-6 h-6 text-violet-400" />
                        <span className="font-bold text-white/60">
                            {currentQ.type === 'poll' ? 'Poll' : 'Question'} <span className="text-white">{(session.current_question || 0) + 1}</span> of {questions.length}
                        </span>
                        {currentQ.type === 'poll' && (
                            <span className="bg-violet-500/30 text-violet-300 px-2 py-1 rounded-full text-xs font-bold uppercase">Support Poll</span>
                        )}
                    </div>
                    <div className="flex items-center gap-2 bg-white/10 px-4 py-2 rounded-full">
                        <Users className="w-4 h-4 text-green-400" />
                        <span className="font-bold text-white">{players.length}</span>
                        <span className="text-white/50">connected</span>
                    </div>
                    <button
                        onClick={handleSkipToLeaderboard}
                        className="bg-white/10 hover:bg-white/20 text-white px-4 py-2 rounded-lg font-bold text-sm transition-colors"
                    >
                        Skip
                    </button>
                </div>

                {/* Question Stage */}
                <div className="flex-1 flex flex-col items-center justify-center p-8 text-center gap-10">
                    <h1 className="text-5xl font-black text-white max-w-4xl leading-tight">
                        {currentQ.text}
                    </h1>

                    {/* Timer */}
                    <div className="relative w-28 h-28">
                        <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
                            <circle cx="50" cy="50" r="45" fill="none" stroke="rgba(255,255,255,0.1)" strokeWidth="8" />
                            <circle
                                cx="50" cy="50" r="45"
                                fill="none"
                                stroke="#8b5cf6"
                                strokeWidth="8"
                                strokeLinecap="round"
                                strokeDasharray="283"
                                strokeDashoffset={(283 - (283 * (timeLeft || 0)) / (currentQ.time_limit || 20))}
                                className="transition-all duration-1000 ease-linear"
                            />
                        </svg>
                        <div className="absolute inset-0 flex items-center justify-center">
                            <span className="text-4xl font-black text-white font-mono animate-pulse">
                                {timeLeft}
                            </span>
                        </div>
                    </div>

                    {/* Options Grid */}
                    <div className="grid grid-cols-2 gap-4 w-full max-w-4xl">
                        {currentQ.options.map((opt, idx) => (
                            <div
                                key={opt.id}
                                className={`btn-answer ${answerColors[idx % 4]}`}
                            >
                                <span className="text-4xl opacity-60">{shapes[idx % 4]}</span>
                                <span className="text-xl">{opt.text}</span>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        );
    }

    // RENDER: Leaderboard State
    if (session.status === 'leaderboard') {
        const currentQ = questions[session.current_question || 0];
        const isPoll = currentQ?.type === 'poll';
        const isLastQuestion = (session.current_question || 0) >= questions.length - 1;

        // For polls, show vote results
        if (isPoll && currentQ) {
            const totalVotes = Object.values(pollResults).reduce((a, b) => a + b, 0);
            const answerColors = ['bg-red-500', 'bg-blue-500', 'bg-yellow-500', 'bg-green-500'];
            const shapes = ['▲', '◆', '●', '■'];

            return (
                <div className="bg-game min-h-screen flex flex-col">
                    <div className="h-16 flex items-center justify-between px-8 bg-black/40 backdrop-blur-lg border-b border-white/10">
                        <div className="flex items-center gap-2">
                            <BarChart3 className="w-6 h-6 text-violet-400" />
                            <span className="font-bold text-xl text-white">Poll Results</span>
                        </div>
                        <button
                            onClick={handleNextQuestion}
                            className="btn-glow flex items-center gap-2"
                        >
                            {isLastQuestion ? 'Show Final Results' : 'Next Question'} <ChevronRight className="w-4 h-4" />
                        </button>
                    </div>

                    <div className="flex-1 flex flex-col items-center justify-center p-8">
                        <h2 className="text-3xl font-bold text-white mb-8">{currentQ.text}</h2>

                        <div className="w-full max-w-3xl space-y-4">
                            {currentQ.options.map((opt, idx) => {
                                const votes = pollResults[opt.id] || 0;
                                const percentage = totalVotes > 0 ? Math.round((votes / totalVotes) * 100) : 0;
                                const isWinner = votes === Math.max(...Object.values(pollResults), 0) && votes > 0;

                                return (
                                    <div
                                        key={opt.id}
                                        className={clsx(
                                            "relative overflow-hidden rounded-xl border-2 shadow-lg animate-slide-up",
                                            isWinner ? "border-yellow-500/50 ring-2 ring-yellow-500/30" : "border-white/10"
                                        )}
                                        style={{ animationDelay: `${idx * 100}ms` }}
                                    >
                                        {/* Background bar */}
                                        <div
                                            className={clsx("absolute inset-0 transition-all duration-1000", answerColors[idx % 4])}
                                            style={{ width: `${percentage}%`, opacity: 0.6 }}
                                        />

                                        {/* Content */}
                                        <div className="relative flex items-center justify-between p-4 bg-black/30">
                                            <div className="flex items-center gap-4">
                                                <span className="text-3xl">{shapes[idx % 4]}</span>
                                                <span className="text-xl font-bold text-white">{opt.text}</span>
                                                {isWinner && (
                                                    <span className="bg-yellow-500 text-black px-2 py-0.5 rounded-full text-xs font-black uppercase">Winner</span>
                                                )}
                                            </div>
                                            <div className="flex items-center gap-4">
                                                <span className="text-2xl font-black text-white">{percentage}%</span>
                                                <span className="text-white/60 font-medium">{votes} votes</span>
                                            </div>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>

                        <div className="mt-8 text-white/50 font-medium">
                            Total votes: {totalVotes}
                        </div>
                    </div>
                </div>
            );
        }

        // For regular questions, show player leaderboard
        const sortedPlayers = [...players].sort((a, b) => b.score - a.score).slice(0, 5);

        return (
            <div className="bg-game min-h-screen flex flex-col">
                <div className="h-16 flex items-center justify-between px-8 bg-black/40 backdrop-blur-lg border-b border-white/10">
                    <div className="flex items-center gap-2">
                        <Trophy className="w-6 h-6 text-yellow-400" />
                        <span className="font-bold text-xl text-white">Leaderboard</span>
                    </div>
                    <button
                        onClick={handleNextQuestion}
                        className="btn-glow flex items-center gap-2"
                    >
                        {isLastQuestion ? 'Show Final Results' : 'Next Question'} <ChevronRight className="w-4 h-4" />
                    </button>
                </div>

                <div className="flex-1 flex flex-col items-center justify-center p-8">
                    <div className="w-full max-w-3xl space-y-4">
                        {sortedPlayers.map((player, idx) => (
                            <div
                                key={player.id}
                                className={clsx(
                                    "flex items-center justify-between p-4 rounded-xl border-2 shadow-lg animate-slide-up bg-white/10 backdrop-blur",
                                    idx === 0 ? "border-yellow-500/50 bg-yellow-500/10" :
                                        idx === 1 ? "border-zinc-400/50 bg-zinc-400/10" :
                                            idx === 2 ? "border-orange-500/50 bg-orange-500/10" : "border-white/10"
                                )}
                                style={{ animationDelay: `${idx * 100}ms` }}
                            >
                                <div className="flex items-center gap-6">
                                    <div className={clsx(
                                        "w-12 h-12 flex items-center justify-center rounded-full font-black text-xl",
                                        idx === 0 ? "bg-yellow-500 text-black" :
                                            idx === 1 ? "bg-zinc-400 text-black" :
                                                idx === 2 ? "bg-orange-600 text-white" : "bg-white/20 text-white"
                                    )}>
                                        {idx + 1}
                                    </div>
                                    <span className="text-2xl font-bold text-white">{player.nickname}</span>
                                </div>
                                <div className="text-2xl font-black text-white">
                                    {player.score} <span className="text-sm font-medium opacity-60">pts</span>
                                </div>
                            </div>
                        ))}

                        {sortedPlayers.length === 0 && (
                            <div className="text-center text-white/50 text-xl py-20">
                                No players yet!
                            </div>
                        )}
                    </div>
                </div>
            </div>
        )
    }

    // RENDER: Final Results State
    if (session.status === 'finished') {
        const sortedPlayers = [...players].sort((a, b) => b.score - a.score);
        const topThree = sortedPlayers.slice(0, 3);
        const others = sortedPlayers.slice(3);

        return (
            <div className="bg-game min-h-screen flex flex-col">
                {/* Header */}
                <div className="h-16 flex items-center justify-between px-8 bg-black/40 backdrop-blur-lg border-b border-white/10">
                    <div className="flex items-center gap-2">
                        <Trophy className="w-6 h-6 text-yellow-400" />
                        <span className="font-bold text-xl text-white">Final Results</span>
                    </div>
                    <button
                        onClick={handleFinishGame}
                        className="btn-glow flex items-center gap-2"
                    >
                        Finish Game <ChevronRight className="w-4 h-4" />
                    </button>
                </div>

                {/* Main Content */}
                <div className="flex-1 flex flex-col items-center justify-center p-8 overflow-y-auto">
                    <Sparkles className="w-16 h-16 text-yellow-400 mb-4 animate-pulse" />
                    <h1 className="text-6xl font-black bg-gradient-to-r from-yellow-400 via-orange-400 to-pink-400 bg-clip-text text-transparent mb-12">Game Over!</h1>

                    {topThree.length > 0 && (
                        <div className="w-full max-w-5xl mb-12">
                            <h2 className="text-3xl font-black text-white mb-8 text-center">🏆 Top Performers 🏆</h2>
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                {topThree.map((player, idx) => (
                                    <div
                                        key={player.id}
                                        className={clsx(
                                            "flex flex-col items-center p-8 rounded-2xl border-4 shadow-2xl animate-slide-up backdrop-blur",
                                            idx === 0 ? "border-yellow-500 bg-gradient-to-br from-yellow-500/20 to-yellow-600/20" :
                                                idx === 1 ? "border-zinc-400 bg-gradient-to-br from-zinc-400/20 to-zinc-500/20" :
                                                    "border-orange-600 bg-gradient-to-br from-orange-600/20 to-orange-700/20"
                                        )}
                                        style={{ animationDelay: `${idx * 150}ms` }}
                                    >
                                        <div className={clsx(
                                            "w-24 h-24 flex items-center justify-center rounded-full font-black text-5xl mb-4 shadow-lg",
                                            idx === 0 ? "bg-gradient-to-br from-yellow-400 to-yellow-600 text-black" :
                                                idx === 1 ? "bg-gradient-to-br from-zinc-300 to-zinc-500 text-black" :
                                                    "bg-gradient-to-br from-orange-500 to-orange-700 text-white"
                                        )}>
                                            {idx === 0 ? '🥇' : idx === 1 ? '🥈' : '🥉'}
                                        </div>
                                        <span className="text-2xl font-black text-white text-center mb-2">{player.nickname}</span>
                                        <span className="text-4xl font-black bg-gradient-to-r from-white to-white/80 bg-clip-text text-transparent">{player.score.toLocaleString()}</span>
                                        <span className="text-sm text-white/60 font-bold uppercase tracking-wider">points</span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Other Players */}
                    {others.length > 0 && (
                        <div className="w-full max-w-4xl mb-8">
                            <h3 className="text-2xl font-bold text-white mb-6 text-center">📊 All Rankings</h3>
                            <div className="space-y-3">
                                {others.map((player, idx) => (
                                    <div
                                        key={player.id}
                                        className="flex items-center justify-between p-4 rounded-xl bg-white/10 backdrop-blur border border-white/10 hover:bg-white/15 transition-all animate-slide-up"
                                        style={{ animationDelay: `${(idx + 3) * 50}ms` }}
                                    >
                                        <div className="flex items-center gap-4">
                                            <div className="w-12 h-12 flex items-center justify-center rounded-full bg-white/20 text-white font-black text-lg">
                                                {idx + 4}
                                            </div>
                                            <span className="text-xl font-bold text-white">{player.nickname}</span>
                                        </div>
                                        <span className="text-2xl font-black text-white">
                                            {player.score.toLocaleString()} <span className="text-sm opacity-60">pts</span>
                                        </span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Game Stats */}
                    <div className="card-glass p-8 mt-4">
                        <h3 className="text-xl font-bold text-white mb-6 text-center">📈 Game Statistics</h3>
                        <div className="grid grid-cols-3 gap-8 text-center">
                            <div>
                                <div className="text-4xl font-black text-violet-400 mb-2">{questions.length}</div>
                                <div className="text-sm text-white/60 font-bold uppercase tracking-wider">Questions</div>
                            </div>
                            <div>
                                <div className="text-4xl font-black text-green-400 mb-2">{players.length}</div>
                                <div className="text-sm text-white/60 font-bold uppercase tracking-wider">Players</div>
                            </div>
                            <div>
                                <div className="text-4xl font-black text-yellow-400 mb-2">
                                    {questions.filter(q => q.type === 'poll').length}
                                </div>
                                <div className="text-sm text-white/60 font-bold uppercase tracking-wider">Polls</div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    // RENDER: Lobby State (Default)
    return (
        <div className="bg-game min-h-screen flex flex-col">
            {/* Header */}
            <header className="h-20 border-b border-white/10 flex items-center justify-between px-8 bg-black/40 backdrop-blur-lg">
                <Link href="/" className="flex items-center gap-2">
                    <Gamepad2 className="w-6 h-6 text-violet-400" />
                    <span className="font-black text-xl text-white">PGHoot</span>
                </Link>
                <div className="flex items-center gap-4">
                    <div className="flex items-center gap-2 bg-white/10 px-4 py-2 rounded-full">
                        <Users className="w-5 h-5 text-violet-400" />
                        <span className="font-bold text-lg text-white">{players.length}</span>
                    </div>
                    <button
                        onClick={handleStartGame}
                        disabled={players.length === 0 || isStarting}
                        className="btn-glow flex items-center gap-2 text-lg disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        {isStarting ? <Loader2 className="w-5 h-5 animate-spin" /> : <Play className="w-5 h-5 fill-current" />}
                        Start Game
                    </button>
                </div>
            </header>

            {/* Main Stage */}
            <main className="flex-1 flex flex-col items-center justify-center relative overflow-hidden">
                {/* Background decorations */}
                <div className="absolute top-20 left-20 w-60 h-60 bg-violet-500/10 rounded-full blur-3xl" />
                <div className="absolute bottom-20 right-20 w-80 h-80 bg-blue-500/10 rounded-full blur-3xl" />

                <div className="relative z-10 flex flex-col items-center gap-8">
                    <div className="text-white/50 font-medium uppercase tracking-widest text-sm">
                        Join at <span className="text-white font-bold">pghoot.com</span> with PIN:
                    </div>

                    <div
                        onClick={copyPin}
                        className="group relative cursor-pointer"
                    >
                        <div className="pin-display">
                            {session.pin}
                        </div>
                        <div className={`absolute -right-14 top-1/2 -translate-y-1/2 transition-all ${copied ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'}`}>
                            {copied ? (
                                <span className="text-green-400 text-sm font-bold">Copied!</span>
                            ) : (
                                <Copy className="w-8 h-8 text-white/30" />
                            )}
                        </div>
                    </div>

                    {/* QR Code */}
                    <div className="bg-white p-5 rounded-2xl shadow-2xl">
                        {joinUrl && (
                            <QRCode
                                value={joinUrl}
                                size={200}
                                viewBox={`0 0 256 256`}
                                style={{ height: "auto", maxWidth: "100%", width: "100%" }}
                            />
                        )}
                    </div>
                </div>
            </main>

            {/* Player Grid */}
            <div className="h-1/3 bg-black/40 backdrop-blur-lg border-t border-white/10 p-8 overflow-y-auto">
                <div className="flex flex-wrap gap-3 justify-center max-w-7xl mx-auto">
                    {players.length === 0 ? (
                        <div className="flex flex-col items-center gap-3 text-white/40">
                            <Loader2 className="w-6 h-6 animate-spin" />
                            <p className="font-medium">Waiting for players to join...</p>
                        </div>
                    ) : (
                        players.map((player, idx) => (
                            <div
                                key={player.id}
                                className="bg-white/10 backdrop-blur px-5 py-3 rounded-xl font-bold text-white animate-slide-up border border-white/10"
                                style={{ animationDelay: `${idx * 50}ms` }}
                            >
                                {player.nickname}
                            </div>
                        ))
                    )}
                </div>
            </div>
        </div>
    );
}
