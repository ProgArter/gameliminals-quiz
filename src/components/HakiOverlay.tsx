'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { useGameStore } from '@/store/useGameStore';
import { LightningSparks } from './ParticleEffects';

export default function HakiOverlay() {
    const hakiActive = useGameStore((s) => s.hakiActive);
    const streak = useGameStore((s) => s.streak);

    return (
        <>
            {/* Lightning Sparks */}
            <LightningSparks active={hakiActive} />

            {/* Full screen overlay */}
            <AnimatePresence>
                {hakiActive && (
                    <motion.div
                        className="fixed inset-0 z-40 pointer-events-none"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.15 }}
                    >
                        {/* Screen darken with invert flash */}
                        <motion.div
                            className="absolute inset-0"
                            initial={{ backgroundColor: 'rgba(0,0,0,0)' }}
                            animate={{
                                backgroundColor: [
                                    'rgba(0,0,0,0)',
                                    'rgba(0,0,0,0.8)',
                                    'rgba(220,38,38,0.15)',
                                    'rgba(0,0,0,0.4)',
                                    'rgba(0,0,0,0)',
                                ],
                            }}
                            transition={{ duration: 1.5 }}
                        />

                        {/* Red lightning border */}
                        <motion.div
                            className="absolute inset-0"
                            style={{
                                boxShadow: 'inset 0 0 80px rgba(220, 38, 38, 0.6), inset 0 0 160px rgba(220, 38, 38, 0.3)',
                            }}
                            animate={{
                                opacity: [0, 1, 0.3, 1, 0.5, 0],
                            }}
                            transition={{ duration: 1.5 }}
                        />

                        {/* Haki text */}
                        <motion.div
                            className="absolute inset-0 flex items-center justify-center"
                            initial={{ scale: 3, opacity: 0 }}
                            animate={{ scale: 1, opacity: [0, 1, 1, 0] }}
                            transition={{ duration: 1.5, times: [0, 0.2, 0.7, 1] }}
                        >
                            <div className="text-center">
                                <h2
                                    className="text-5xl md:text-6xl font-black text-red-500"
                                    style={{
                                        fontFamily: 'var(--font-pirata)',
                                        textShadow: '0 0 30px rgba(220, 38, 38, 0.8), 0 0 60px rgba(220, 38, 38, 0.4)',
                                    }}
                                >
                                    CONQUEROR&apos;S HAKI!
                                </h2>
                                <p className="text-red-300 text-lg mt-2 font-bold">
                                    🔥 {streak} Streak — x1.5 Score Multiplier! 🔥
                                </p>
                            </div>
                        </motion.div>

                        {/* Crackle lines along borders */}
                        {Array.from({ length: 6 }).map((_, i) => (
                            <motion.div
                                key={i}
                                className="absolute bg-red-500"
                                style={{
                                    width: '2px',
                                    height: `${20 + Math.random() * 30}%`,
                                    left: i < 3 ? `${Math.random() * 10}%` : `${90 + Math.random() * 10}%`,
                                    top: `${Math.random() * 70}%`,
                                    boxShadow: '0 0 10px #dc2626, 0 0 20px #dc2626',
                                    transform: `rotate(${-20 + Math.random() * 40}deg)`,
                                }}
                                animate={{
                                    opacity: [0, 1, 0, 0.8, 0],
                                    scaleY: [0.5, 1, 0.7, 1.2, 0],
                                }}
                                transition={{
                                    duration: 0.8,
                                    delay: Math.random() * 0.3,
                                    repeat: 1,
                                }}
                            />
                        ))}
                    </motion.div>
                )}
            </AnimatePresence>
        </>
    );
}
