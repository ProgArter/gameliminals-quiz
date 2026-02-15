'use client';

import { useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useGameStore } from '@/store/useGameStore';
import { useGameEngine } from '@/hooks/useGameEngine';
import JoinCrew from '@/components/JoinCrew';
import WaitingScreen from '@/components/WaitingScreen';
import QuestionBattle from '@/components/QuestionBattle';
import AnswerFeedback from '@/components/AnswerFeedback';
import BountyBoard from '@/components/BountyBoard';
import HakiOverlay from '@/components/HakiOverlay';
import VideoBackground from '@/components/VideoBackground';
import { FireEmbers, RubberBounce, RoomPulse } from '@/components/ParticleEffects';
import { audioManager } from '@/lib/audio';

export default function GameClient() {
    const phase = useGameStore((s) => s.phase);
    const devilFruit = useGameStore((s) => s.devilFruit);
    const isMuted = useGameStore((s) => s.isMuted);
    const score = useGameStore((s) => s.score);
    const streak = useGameStore((s) => s.streak);
    const { submitAnswer, joinGame } = useGameEngine();

    // Play BGM in lobby
    useEffect(() => {
        if (phase === 'lobby') {
            audioManager?.playBGM();
        } else {
            audioManager?.stopBGM();
        }
    }, [phase]);

    const handleMuteToggle = () => {
        audioManager?.toggleMute();
        useGameStore.getState().toggleMute();
    };

    return (
        <div className="relative min-h-[100dvh] overflow-hidden">
            {/* Global Video Background */}
            <VideoBackground />

            {/* Devil Fruit ambient effects — each fruit gets its own */}
            {devilFruit === 'mera' && <FireEmbers active={phase !== 'join'} />}
            {devilFruit === 'gomu' && <RubberBounce active={phase !== 'join'} />}
            {devilFruit === 'ope' && <RoomPulse active={phase !== 'join'} />}

            {/* Haki Overlay (streak system) */}
            <HakiOverlay />

            {/* Top Bar: Mute + Score */}
            <div className="fixed top-0 left-0 right-0 z-50 flex items-center justify-between px-3 py-2 sm:px-4 sm:py-3">
                <button
                    onClick={handleMuteToggle}
                    className="w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-black/40 backdrop-blur-sm border border-white/10
            flex items-center justify-center text-base sm:text-lg hover:bg-black/60 transition-all cursor-pointer
            active:scale-90"
                    title={isMuted ? 'Unmute' : 'Mute'}
                >
                    {isMuted ? '🔇' : '🔊'}
                </button>

                {/* Live score display (after joining) */}
                {phase !== 'join' && (
                    <motion.div
                        className="flex items-center gap-2 sm:gap-3"
                        initial={{ opacity: 0, y: -20 }}
                        animate={{ opacity: 1, y: 0 }}
                    >
                        {streak >= 2 && (
                            <motion.span
                                className="text-xs sm:text-sm px-2 py-1 rounded-lg bg-red-500/20 border border-red-500/40 text-red-300 font-bold"
                                key={streak}
                                initial={{ scale: 1.5 }}
                                animate={{ scale: 1 }}
                            >
                                🔥 x{streak}
                            </motion.span>
                        )}
                        <motion.div
                            className="bg-black/40 backdrop-blur-sm border border-yellow-500/30 rounded-xl px-3 py-1.5 sm:px-4 sm:py-2"
                            key={score}
                            animate={{ scale: [1, 1.1, 1] }}
                            transition={{ duration: 0.3 }}
                        >
                            <span className="text-yellow-400 font-bold text-sm sm:text-base" style={{ fontFamily: 'var(--font-pirata)' }}>
                                💰 {score.toLocaleString()}
                            </span>
                        </motion.div>
                    </motion.div>
                )}
            </div>

            {/* Phase Renderer */}
            <AnimatePresence mode="wait">
                {phase === 'join' && (
                    <motion.div
                        key="join"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0, scale: 0.95 }}
                        transition={{ duration: 0.5 }}
                        className="relative z-10"
                    >
                        <JoinCrew onJoin={joinGame} />
                    </motion.div>
                )}

                {phase === 'lobby' && (
                    <motion.div
                        key="lobby"
                        initial={{ opacity: 0, y: 50 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -50 }}
                        transition={{ duration: 0.5, ease: 'easeOut' }}
                        className="relative z-10"
                    >
                        <WaitingScreen />
                    </motion.div>
                )}

                {phase === 'question' && (
                    <motion.div
                        key="question"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.3 }}
                        className="relative z-10"
                    >
                        <QuestionBattle onAnswer={submitAnswer} />
                    </motion.div>
                )}

                {phase === 'answer_reveal' && (
                    <motion.div
                        key="answer_reveal"
                        initial={{ opacity: 0, scale: 0.8 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 1.2 }}
                        transition={{ duration: 0.5, type: 'spring', stiffness: 200 }}
                        className="relative z-10"
                    >
                        <AnswerFeedback />
                    </motion.div>
                )}

                {phase === 'leaderboard' && (
                    <motion.div
                        key="leaderboard"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.6 }}
                        className="relative z-10"
                    >
                        <BountyBoard />
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}
