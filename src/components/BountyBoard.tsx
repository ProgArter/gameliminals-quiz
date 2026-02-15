'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { useGameStore } from '@/store/useGameStore';
import WantedPoster from './WantedPoster';

export default function BountyBoard() {
    const leaderboard = useGameStore((s) => s.leaderboard);
    const playerId = useGameStore((s) => s.playerId);

    const playerRank = leaderboard.findIndex((p) => p.id === playerId) + 1;
    const playerEntry = leaderboard.find((p) => p.id === playerId);

    return (
        <div className="min-h-[100dvh] flex flex-col items-center px-4 pt-16 pb-6 sm:px-6 sm:pt-8 sm:pb-8 relative overflow-y-auto">
            {/* Title */}
            <motion.div
                className="text-center mb-4 sm:mb-6 relative z-10 w-full"
                initial={{ opacity: 0, y: -30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6 }}
            >
                <h1
                    className="text-3xl sm:text-4xl md:text-5xl font-bold mb-1"
                    style={{
                        fontFamily: 'var(--font-pirata)',
                        color: '#f5c518',
                        textShadow: '2px 2px 0 #000, 0 0 30px rgba(245, 197, 24, 0.4)',
                    }}
                >
                    🏴‍☠️ BOUNTY BOARD 🏴‍☠️
                </h1>
                <p className="text-gray-500 text-xs sm:text-sm">The most wanted pirates of the Grand Line!</p>
            </motion.div>

            {/* Your rank callout */}
            <AnimatePresence>
                {playerEntry && playerRank > 0 && (
                    <motion.div
                        className="bg-black/40 backdrop-blur-sm border border-straw-hat/30 rounded-2xl px-5 py-2.5 sm:px-6 sm:py-3 mb-6 sm:mb-8 text-center relative z-10"
                        initial={{ opacity: 0, scale: 0.8 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: 0.5 }}
                    >
                        <p className="text-gray-500 text-[10px] sm:text-xs uppercase tracking-wider">Your Rank</p>
                        <p className="text-xl sm:text-2xl font-bold text-straw-hat" style={{ fontFamily: 'var(--font-pirata)' }}>
                            #{playerRank} — {playerEntry.score.toLocaleString()} pts
                        </p>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* SPACER for Crown Clearance */}
            <div className="h-24 sm:h-28 w-full" aria-hidden="true" />

            {/* ===== POSTER GRID ===== */}
            <div className="w-full max-w-5xl relative z-10">

                {/* TOP 3 PODIUM */}
                {leaderboard.length > 0 && (
                    <div className="mb-6 sm:mb-8">
                        {/* Mobile: vertical stack, centered */}
                        {/* Desktop: row with #2,#1,#3 podium style */}
                        <div className="flex flex-col items-center gap-4 sm:flex-row sm:justify-center sm:items-end sm:gap-6">
                            {/* On desktop: reorder so #1 is in the center and elevated */}
                            {/* Mobile: show in order 1,2,3 top to bottom */}

                            {/* #2 — shown second on desktop (left), second on mobile */}
                            {leaderboard[1] && (
                                <motion.div
                                    className="order-2 sm:order-1 sm:mb-0"
                                    initial={{ opacity: 0, rotateY: 180 }}
                                    animate={{ opacity: 1, rotateY: 0 }}
                                    transition={{ delay: 0.4, duration: 0.8 }}
                                >
                                    <WantedPoster
                                        name={leaderboard[1].nickname}
                                        score={leaderboard[1].score}
                                        rank={2}
                                        devilFruit={leaderboard[1].devil_fruit_type}
                                        delay={0.4}
                                        size="medium"
                                    />
                                </motion.div>
                            )}

                            {/* #1 KING — first on mobile, center on desktop with elevation */}
                            {leaderboard[0] && (
                                <motion.div
                                    className="order-1 sm:order-2 sm:-mb-2"
                                    initial={{ opacity: 0, rotateY: 180 }}
                                    animate={{ opacity: 1, rotateY: 0 }}
                                    transition={{ delay: 0, duration: 0.8 }}
                                >
                                    <WantedPoster
                                        name={leaderboard[0].nickname}
                                        score={leaderboard[0].score}
                                        rank={1}
                                        devilFruit={leaderboard[0].devil_fruit_type}
                                        delay={0}
                                        size="large"
                                    />
                                </motion.div>
                            )}

                            {/* #3 — shown third on both */}
                            {leaderboard[2] && (
                                <motion.div
                                    className="order-3 sm:mb-0"
                                    initial={{ opacity: 0, rotateY: 180 }}
                                    animate={{ opacity: 1, rotateY: 0 }}
                                    transition={{ delay: 0.8, duration: 0.8 }}
                                >
                                    <WantedPoster
                                        name={leaderboard[2].nickname}
                                        score={leaderboard[2].score}
                                        rank={3}
                                        devilFruit={leaderboard[2].devil_fruit_type}
                                        delay={0.8}
                                        size="medium"
                                    />
                                </motion.div>
                            )}
                        </div>
                    </div>
                )}

                {/* REMAINING PLAYERS (4th to 10th) */}
                {leaderboard.length > 3 && (
                    <>
                        <motion.div
                            className="w-full h-px bg-white/10 mb-4 sm:mb-5"
                            initial={{ scaleX: 0 }}
                            animate={{ scaleX: 1 }}
                            transition={{ delay: 1.2, duration: 0.6 }}
                        />
                        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
                            {leaderboard.slice(3, 10).map((player, index) => (
                                <motion.div
                                    key={player.id}
                                    className="flex justify-center"
                                    initial={{ opacity: 0, y: 20 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: 1.3 + index * 0.12 }}
                                >
                                    <WantedPoster
                                        name={player.nickname}
                                        score={player.score}
                                        rank={index + 4}
                                        devilFruit={player.devil_fruit_type}
                                        delay={1.3 + index * 0.12}
                                        size="compact"
                                    />
                                </motion.div>
                            ))}
                        </div>
                    </>
                )}
            </div>
        </div >
    );
}
