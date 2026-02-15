'use client';

import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/lib/supabase';
import { questions } from '@/lib/questions';
import type { RealtimeChannel } from '@supabase/supabase-js';

const ADMIN_KEY = 'onepiece-nakama-2024';

interface LeaderboardPlayer {
    id: string;
    nickname: string;
    devil_fruit_type: string;
    score: number;
    streak_count: number;
}

const fruitEmoji: Record<string, string> = {
    gomu: '🫧',
    mera: '🔥',
    ope: '💠',
};

export default function AdminDashboard() {
    const [authenticated, setAuthenticated] = useState(false);
    const [keyInput, setKeyInput] = useState('');
    const [channel, setChannel] = useState<RealtimeChannel | null>(null);
    const [gameStatus, setGameStatus] = useState<string>('lobby');
    const [currentIndex, setCurrentIndex] = useState(0);
    const [crewCount, setCrewCount] = useState(0);
    const [answerCount, setAnswerCount] = useState(0);
    const [loading, setLoading] = useState(false);
    const [leaderboard, setLeaderboard] = useState<LeaderboardPlayer[]>([]);
    const [activeTab, setActiveTab] = useState<'question' | 'leaderboard'>('question');

    // Check URL param for key
    useEffect(() => {
        const params = new URLSearchParams(window.location.search);
        const key = params.get('key');
        if (key === ADMIN_KEY) setAuthenticated(true);
    }, []);

    // Setup channel
    useEffect(() => {
        if (!authenticated) return;
        const ch = supabase.channel('game', {
            config: { broadcast: { self: true } },
        });

        // Listen to broadcast events so admin gets live updates
        ch.on('broadcast', { event: 'crew_count' }, (payload) => {
            const count = payload.payload?.count;
            if (typeof count === 'number') setCrewCount(count);
        });

        ch.subscribe();
        setChannel(ch);
        loadGameState();
        loadCrewCount();
        loadLeaderboard();
        return () => { ch.unsubscribe(); };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [authenticated]);

    const loadGameState = async () => {
        const { data } = await supabase.from('game_state').select('*').single();
        if (data) {
            setGameStatus(data.status);
            setCurrentIndex(data.current_question_index);
        }
    };

    const loadCrewCount = async () => {
        // Try RPC first
        const { data, error } = await supabase.rpc('get_crew_count');
        if (!error && data !== null && data !== undefined) {
            setCrewCount(data);
            return;
        }
        // Fallback: direct count query
        const { count } = await supabase
            .from('players')
            .select('*', { count: 'exact', head: true });
        if (count !== null) setCrewCount(count);
    };

    const loadLeaderboard = async () => {
        const { data } = await supabase
            .from('players')
            .select('id, nickname, devil_fruit_type, score, streak_count')
            .order('score', { ascending: false })
            .limit(1000); // Fetch up to 1000 so everyone gets a rank
        if (data) setLeaderboard(data);
    };

    const loadAnswerCount = useCallback(async (qIndex: number) => {
        const { count } = await supabase
            .from('answers')
            .select('*', { count: 'exact', head: true })
            .eq('question_index', qIndex);
        setAnswerCount(count || 0);
    }, []);

    // Poll
    useEffect(() => {
        if (!authenticated) return;
        const interval = setInterval(() => {
            loadCrewCount();
            loadLeaderboard();
            if (gameStatus === 'question') loadAnswerCount(currentIndex);
        }, 3000);
        return () => clearInterval(interval);
    }, [authenticated, gameStatus, currentIndex, loadAnswerCount]);

    const updateGameState = async (status: string, questionIndex: number) => {
        await supabase
            .from('game_state')
            .update({
                status,
                current_question_index: questionIndex,
                question_started_at: status === 'question' ? new Date().toISOString() : null,
                updated_at: new Date().toISOString(),
            })
            .eq('id', 1);
    };

    const broadcastNewQuestion = async () => {
        if (!channel) return;
        setLoading(true);
        const startedAt = Date.now();
        await updateGameState('question', currentIndex);
        channel.send({
            type: 'broadcast',
            event: 'new_question',
            payload: { question_index: currentIndex, started_at: startedAt },
        });
        setGameStatus('question');
        setAnswerCount(0);
        setLoading(false);
    };

    const broadcastRevealAnswer = async () => {
        if (!channel) return;
        await updateGameState('answer_reveal', currentIndex);
        channel.send({
            type: 'broadcast',
            event: 'reveal_answer',
            payload: { question_index: currentIndex },
        });
        setGameStatus('answer_reveal');
    };

    const nextQuestion = () => {
        if (currentIndex < questions.length - 1) setCurrentIndex((prev) => prev + 1);
    };

    const showLeaderboard = async () => {
        if (!channel) return;
        setLoading(true);
        const { data } = await supabase
            .from('players')
            .select('id, nickname, devil_fruit_type, score, streak_count')
            .order('score', { ascending: false })
            .limit(1000); // Fetch up to 1000 so everyone gets a rank
        await updateGameState('leaderboard', currentIndex);
        channel.send({
            type: 'broadcast',
            event: 'show_leaderboard',
            payload: { leaderboard: data || [] },
        });
        setGameStatus('leaderboard');
        setLoading(false);
        loadLeaderboard();
    };

    const resetGame = async () => {
        if (!confirm('⚠️ FULL RESET?\n\nThis will permanently delete:\n• All players\n• All scores & streaks\n• All answers\n\nEveryone will need to rejoin.\nThis cannot be undone!')) return;
        setLoading(true);

        // Delete answers first (FK constraint: answers references players)
        const r1 = await supabase.from('answers').delete().gte('created_at', '2000-01-01');
        if (r1.error) console.error('Delete answers failed:', r1.error.message);

        // Delete all players
        const r2 = await supabase.from('players').delete().gte('joined_at', '2000-01-01');
        if (r2.error) console.error('Delete players failed:', r2.error.message);

        // Reset game_state back to lobby
        const r3 = await supabase
            .from('game_state')
            .update({
                status: 'lobby',
                current_question_index: 0,
                question_started_at: null,
                updated_at: new Date().toISOString(),
            })
            .eq('id', 1);
        if (r3.error) console.error('Reset game_state failed:', r3.error.message);

        // Reset local state
        setCurrentIndex(0);
        setGameStatus('lobby');
        setAnswerCount(0);
        setLeaderboard([]);
        setCrewCount(0);

        // Broadcast reset + crew count 0 to all players
        if (channel) {
            channel.send({ type: 'broadcast', event: 'game_reset', payload: {} });
            channel.send({ type: 'broadcast', event: 'crew_count', payload: { count: 0 } });
        }
        setLoading(false);
    };

    // Status config
    const statusConfig: Record<string, { dot: string; label: string; bg: string; text: string }> = {
        lobby: { dot: '🟢', label: 'LOBBY', bg: 'bg-emerald-500/10 border-emerald-500/30', text: 'text-emerald-400' },
        question: { dot: '🔵', label: 'LIVE', bg: 'bg-blue-500/10 border-blue-500/30', text: 'text-blue-400' },
        answer_reveal: { dot: '🟣', label: 'REVEAL', bg: 'bg-purple-500/10 border-purple-500/30', text: 'text-purple-400' },
        leaderboard: { dot: '🟡', label: 'BOARD', bg: 'bg-amber-500/10 border-amber-500/30', text: 'text-amber-400' },
    };
    const status = statusConfig[gameStatus] || statusConfig.lobby;

    // ========== AUTH GATE ==========
    if (!authenticated) {
        return (
            <div
                className="min-h-screen flex items-center justify-center p-4"
                style={{ background: 'linear-gradient(145deg, #0c0f1a 0%, #151a30 50%, #0c0f1a 100%)' }}
            >
                <form
                    onSubmit={(e) => { e.preventDefault(); if (keyInput === ADMIN_KEY) setAuthenticated(true); }}
                    className="w-full max-w-sm"
                >
                    <div className="text-center mb-10">
                        <div className="text-6xl mb-5">⚓</div>
                        <h1
                            className="text-4xl font-bold text-yellow-400 mb-2"
                            style={{ fontFamily: 'var(--font-pirata)' }}
                        >
                            Captain&apos;s Quarters
                        </h1>
                        <p className="text-gray-600 text-sm">Authorized personnel only</p>
                    </div>
                    <div className="space-y-4">
                        <input
                            type="password"
                            value={keyInput}
                            onChange={(e) => setKeyInput(e.target.value)}
                            placeholder="Enter the secret key..."
                            className="w-full px-5 py-4 rounded-2xl bg-white/[0.04] border border-white/10 text-white
                placeholder-gray-600 focus:outline-none focus:border-yellow-500/50 focus:bg-white/[0.06]
                transition-all text-base"
                            autoFocus
                        />
                        <button
                            type="submit"
                            className="w-full py-4 rounded-2xl bg-gradient-to-r from-yellow-500 to-amber-500 text-black
                font-bold text-base hover:from-yellow-400 hover:to-amber-400 transition-all cursor-pointer
                active:scale-[0.98]"
                        >
                            Enter the Bridge
                        </button>
                    </div>
                </form>
            </div>
        );
    }

    // ========== MAIN DASHBOARD ==========
    const currentQ = questions[currentIndex];
    const answerPct = crewCount > 0 ? Math.round((answerCount / crewCount) * 100) : 0;

    return (
        <div
            className="min-h-screen text-white"
            style={{ background: 'linear-gradient(145deg, #0c0f1a 0%, #111827 50%, #0c0f1a 100%)' }}
        >
            {/* ============ HEADER ============ */}
            <header className="border-b border-white/[0.06] bg-white/[0.02]">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <span className="text-2xl sm:text-3xl">⚓</span>
                        <div>
                            <h1
                                className="text-xl sm:text-2xl font-bold text-yellow-400 leading-tight"
                                style={{ fontFamily: 'var(--font-pirata)' }}
                            >
                                Captain&apos;s Dashboard
                            </h1>
                            <p className="text-[11px] text-gray-600 hidden sm:block">Grand Line Quiz Control Center</p>
                        </div>
                    </div>

                    <div className="flex items-center gap-2 sm:gap-3">
                        {/* Crew */}
                        <div className="bg-white/[0.04] border border-white/[0.08] rounded-xl px-3 py-2 sm:px-4 text-center">
                            <div className="text-[10px] text-gray-600 uppercase tracking-wider leading-none">Crew</div>
                            <div className="text-lg sm:text-xl font-bold text-white leading-tight">{crewCount}</div>
                        </div>
                        {/* Status */}
                        <div className={`border rounded-xl px-3 py-2 sm:px-4 text-center ${status.bg}`}>
                            <div className="text-[10px] text-gray-500 uppercase tracking-wider leading-none">Phase</div>
                            <div className={`text-sm sm:text-base font-bold leading-tight ${status.text}`}>
                                {status.dot} {status.label}
                            </div>
                        </div>
                    </div>
                </div>
            </header>

            <div className="max-w-7xl mx-auto px-4 sm:px-6 py-5 sm:py-6">

                {/* ============ CONTROL BUTTONS — top row ============ */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 sm:gap-3 mb-5 sm:mb-6">
                    <button
                        onClick={broadcastNewQuestion}
                        disabled={loading || gameStatus === 'question'}
                        className="group relative py-3 sm:py-4 px-4 rounded-xl font-bold text-sm sm:text-base
              bg-blue-600 hover:bg-blue-500 disabled:opacity-25 disabled:cursor-not-allowed
              cursor-pointer transition-all active:scale-[0.97]
              shadow-lg shadow-blue-600/20"
                    >
                        <span className="relative z-10">🏴‍☠️ Show Question</span>
                    </button>
                    <button
                        onClick={broadcastRevealAnswer}
                        disabled={loading || gameStatus !== 'question'}
                        className="py-3 sm:py-4 px-4 rounded-xl font-bold text-sm sm:text-base
              bg-purple-600 hover:bg-purple-500 disabled:opacity-25 disabled:cursor-not-allowed
              cursor-pointer transition-all active:scale-[0.97]
              shadow-lg shadow-purple-600/20"
                    >
                        👁️ Reveal Answer
                    </button>
                    <button
                        onClick={nextQuestion}
                        disabled={currentIndex >= questions.length - 1}
                        className="py-3 sm:py-4 px-4 rounded-xl font-bold text-sm sm:text-base
              bg-white/[0.06] hover:bg-white/[0.1] border border-white/[0.08]
              disabled:opacity-25 disabled:cursor-not-allowed
              cursor-pointer transition-all active:scale-[0.97]"
                    >
                        ⏭️ Next Q ({currentIndex + 2}/{questions.length})
                    </button>
                    <button
                        onClick={showLeaderboard}
                        disabled={loading}
                        className="py-3 sm:py-4 px-4 rounded-xl font-bold text-sm sm:text-base
              bg-amber-500 text-black hover:bg-amber-400
              disabled:opacity-25 disabled:cursor-not-allowed
              cursor-pointer transition-all active:scale-[0.97]
              shadow-lg shadow-amber-500/20"
                    >
                        🏆 Show Leaderboard
                    </button>
                </div>

                {/* ============ TABS ============ */}
                <div className="flex gap-1 mb-5 sm:mb-6 bg-white/[0.03] rounded-xl p-1 w-fit">
                    <button
                        onClick={() => setActiveTab('question')}
                        className={`px-4 sm:px-5 py-2 rounded-lg text-sm font-medium transition-all cursor-pointer
              ${activeTab === 'question'
                                ? 'bg-white/10 text-white'
                                : 'text-gray-500 hover:text-gray-300'}`}
                    >
                        📜 Question Preview
                    </button>
                    <button
                        onClick={() => setActiveTab('leaderboard')}
                        className={`px-4 sm:px-5 py-2 rounded-lg text-sm font-medium transition-all cursor-pointer
              ${activeTab === 'leaderboard'
                                ? 'bg-white/10 text-white'
                                : 'text-gray-500 hover:text-gray-300'}`}
                    >
                        🏆 Live Leaderboard ({leaderboard.length})
                    </button>
                </div>

                {/* ============ TAB CONTENT ============ */}
                {activeTab === 'question' ? (
                    <div className="space-y-5 sm:space-y-6">
                        {/* Question Card */}
                        <div className="bg-white/[0.03] border border-white/[0.06] rounded-2xl overflow-hidden">
                            {/* Question header bar */}
                            <div className="flex items-center justify-between px-5 sm:px-6 py-3 sm:py-4 bg-white/[0.02] border-b border-white/[0.04]">
                                <div className="flex items-center gap-2 sm:gap-3">
                                    <span className="text-base sm:text-lg">📜</span>
                                    <h2 className="text-base sm:text-lg font-semibold text-gray-300">
                                        Question <span className="text-white font-bold">{currentIndex + 1}</span>
                                        <span className="text-gray-600"> of {questions.length}</span>
                                    </h2>
                                </div>
                                <div className="flex items-center gap-3 text-xs sm:text-sm">
                                    <span className="text-gray-500">⏱ {currentQ?.timeLimit || 15}s</span>
                                    {gameStatus === 'question' && (
                                        <span className="text-blue-400 font-medium">
                                            📝 {answerCount}/{crewCount} answered
                                        </span>
                                    )}
                                </div>
                            </div>

                            {/* Answer progress bar */}
                            {gameStatus === 'question' && crewCount > 0 && (
                                <div className="px-5 sm:px-6 pt-3">
                                    <div className="h-1.5 bg-white/[0.04] rounded-full overflow-hidden">
                                        <div
                                            className="h-full rounded-full transition-all duration-700 ease-out"
                                            style={{
                                                width: `${answerPct}%`,
                                                background: answerPct >= 100
                                                    ? 'linear-gradient(90deg, #22c55e, #16a34a)'
                                                    : 'linear-gradient(90deg, #3b82f6, #818cf8)',
                                            }}
                                        />
                                    </div>
                                </div>
                            )}

                            {/* Question text + options */}
                            {currentQ && (
                                <div className="p-5 sm:p-6 space-y-5">
                                    <p className="text-lg sm:text-xl md:text-2xl font-semibold text-white leading-relaxed">
                                        {currentQ.question}
                                    </p>
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 sm:gap-3">
                                        {currentQ.options.map((opt, i) => {
                                            const isCorrect = i === currentQ.correctOption;
                                            return (
                                                <div
                                                    key={i}
                                                    className={`flex items-start gap-3 p-3.5 sm:p-4 rounded-xl transition-all
                            ${isCorrect
                                                            ? 'bg-emerald-500/10 border border-emerald-500/25'
                                                            : 'bg-white/[0.02] border border-white/[0.06]'
                                                        }`}
                                                >
                                                    <span
                                                        className={`w-8 h-8 rounded-lg flex items-center justify-center text-xs font-bold shrink-0
                              ${isCorrect
                                                                ? 'bg-emerald-500/20 text-emerald-300'
                                                                : 'bg-white/[0.05] text-gray-500'
                                                            }`}
                                                    >
                                                        {['A', 'B', 'C', 'D'][i]}
                                                    </span>
                                                    <span className={`text-sm sm:text-base pt-1 ${isCorrect ? 'text-emerald-300 font-medium' : 'text-gray-400'}`}>
                                                        {opt}
                                                    </span>
                                                    {isCorrect && (
                                                        <span className="ml-auto text-emerald-400 text-lg shrink-0">✅</span>
                                                    )}
                                                </div>
                                            );
                                        })}
                                    </div>
                                </div>
                            )}
                        </div>

                        {/* Question Navigator */}
                        <div className="bg-white/[0.03] border border-white/[0.06] rounded-2xl p-4 sm:p-5">
                            <h3 className="text-[11px] font-semibold text-gray-500 uppercase tracking-widest mb-3">
                                Navigation
                            </h3>
                            <div className="flex flex-wrap gap-1.5">
                                {questions.map((_, i) => (
                                    <button
                                        key={i}
                                        onClick={() => setCurrentIndex(i)}
                                        className={`w-9 h-9 sm:w-10 sm:h-10 rounded-lg text-xs sm:text-sm font-bold
                      transition-all cursor-pointer active:scale-95
                      ${i === currentIndex
                                                ? 'bg-yellow-500 text-black shadow-md shadow-yellow-500/25'
                                                : i < currentIndex
                                                    ? 'bg-white/[0.08] text-gray-400 hover:bg-white/[0.12]'
                                                    : 'bg-white/[0.03] text-gray-600 hover:bg-white/[0.06]'
                                            }`}
                                    >
                                        {i + 1}
                                    </button>
                                ))}
                            </div>
                        </div>
                    </div>
                ) : (
                    /* ============ LEADERBOARD TAB ============ */
                    <div className="bg-white/[0.03] border border-white/[0.06] rounded-2xl overflow-hidden">
                        <div className="flex items-center justify-between px-5 sm:px-6 py-3 sm:py-4 bg-white/[0.02] border-b border-white/[0.04]">
                            <div className="flex items-center gap-2">
                                <span className="text-lg">🏆</span>
                                <h2 className="text-base sm:text-lg font-semibold text-gray-300">Live Leaderboard</h2>
                            </div>
                            <button
                                onClick={loadLeaderboard}
                                className="text-xs text-gray-500 hover:text-gray-300 cursor-pointer transition-colors
                  px-3 py-1.5 rounded-lg bg-white/[0.04] hover:bg-white/[0.08]"
                            >
                                ↻ Refresh
                            </button>
                        </div>

                        {leaderboard.length === 0 ? (
                            <div className="p-12 text-center">
                                <div className="text-5xl mb-4">🏴‍☠️</div>
                                <p className="text-gray-500 text-sm">No pirates have joined yet.</p>
                                <p className="text-gray-600 text-xs mt-1">Players will appear here once they join the quiz.</p>
                            </div>
                        ) : (
                            <div className="divide-y divide-white/[0.04]">
                                {/* Header */}
                                <div className="grid grid-cols-[3rem_1fr_4rem_4rem_4rem] sm:grid-cols-[3.5rem_1fr_5rem_5rem_5rem] gap-2
                  px-5 sm:px-6 py-2.5 text-[10px] sm:text-[11px] text-gray-600 uppercase tracking-wider font-medium">
                                    <span>Rank</span>
                                    <span>Pirate</span>
                                    <span className="text-right">Fruit</span>
                                    <span className="text-right">Streak</span>
                                    <span className="text-right">Score</span>
                                </div>
                                {/* Rows */}
                                {leaderboard.map((player, i) => {
                                    const rank = i + 1;
                                    const rankStyle = rank === 1
                                        ? 'text-yellow-400 bg-yellow-500/10'
                                        : rank === 2
                                            ? 'text-gray-300 bg-gray-400/10'
                                            : rank === 3
                                                ? 'text-amber-600 bg-amber-600/10'
                                                : 'text-gray-500 bg-white/[0.03]';

                                    return (
                                        <div
                                            key={player.id}
                                            className={`grid grid-cols-[3rem_1fr_4rem_4rem_4rem] sm:grid-cols-[3.5rem_1fr_5rem_5rem_5rem] gap-2
                        px-5 sm:px-6 py-3 items-center hover:bg-white/[0.02] transition-colors
                        ${rank <= 3 ? 'bg-white/[0.01]' : ''}`}
                                        >
                                            <span className={`w-7 h-7 sm:w-8 sm:h-8 rounded-lg flex items-center justify-center
                        text-xs font-bold ${rankStyle}`}>
                                                {rank <= 3
                                                    ? ['👑', '🥈', '🥉'][rank - 1]
                                                    : `#${rank}`}
                                            </span>
                                            <span className="text-sm sm:text-base font-medium text-white truncate">
                                                {player.nickname}
                                            </span>
                                            <span className="text-right text-base sm:text-lg">
                                                {fruitEmoji[player.devil_fruit_type] || '🏴‍☠️'}
                                            </span>
                                            <span className="text-right text-xs sm:text-sm text-gray-400">
                                                {player.streak_count > 0 ? `🔥 ${player.streak_count}` : '—'}
                                            </span>
                                            <span className={`text-right text-sm sm:text-base font-bold
                        ${rank === 1 ? 'text-yellow-400' : rank <= 3 ? 'text-gray-200' : 'text-gray-400'}`}>
                                                {player.score.toLocaleString()}
                                            </span>
                                        </div>
                                    );
                                })}
                            </div>
                        )}
                    </div>
                )}

                {/* ============ DANGER ZONE ============ */}
                <div className="mt-8 sm:mt-10 pt-6 border-t border-white/[0.04]">
                    <div className="flex items-center justify-between">
                        <div>
                            <h3 className="text-[11px] font-semibold text-red-500/60 uppercase tracking-widest mb-0.5">
                                Danger Zone
                            </h3>
                            <p className="text-[11px] text-gray-700">Permanently reset all scores, answers, and players</p>
                        </div>
                        <button
                            onClick={resetGame}
                            disabled={loading}
                            className="px-5 py-2.5 rounded-xl text-sm font-semibold cursor-pointer transition-all
                text-red-400/80 bg-red-500/[0.06] border border-red-500/15
                hover:bg-red-500/10 hover:text-red-400 hover:border-red-500/25
                disabled:opacity-25 disabled:cursor-not-allowed
                active:scale-[0.97]"
                        >
                            🔄 Reset Entire Game
                        </button>
                    </div>
                </div>

            </div>
        </div>
    );
}
