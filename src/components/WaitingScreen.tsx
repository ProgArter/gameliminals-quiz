'use client';

import { useEffect, useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useGameStore } from '@/store/useGameStore';

const onePieceFacts = [
    "Oda originally planned One Piece to last only 5 years. It's been 25+ years! 📖",
    "Luffy's character was inspired by Dragon Ball's Son Goku. 🐉",
    "The Straw Hat crew's jolly roger was designed by Usopp in the story! 🏴‍☠️",
    "One Piece has sold over 500 million copies worldwide. 📚",
    "Sanji was originally going to be named 'Naruto'! 🍥",
    "Oda draws each chapter of One Piece almost entirely by himself. ✍️",
    "The Going Merry was the first ship — it had a funeral at sea. 😢",
    "Zoro's three-sword style was inspired by a real swordsman. ⚔️",
    "Chopper's bounty was once just 50 Berries! 🦌",
    "Brook has been dead for 50 years before meeting Luffy. 💀",
    "Ace's tattoo 'ASCE' has the S crossed out — for Sabo! 🔥",
    "Oda hid the number '56' (Gomu) throughout One Piece. 🔢",
    "Nami's tangerine trees were planted by Bellemere. 🍊",
    "Robin can sprout body parts from any surface! 🌸",
    "Franky runs on cola. Literally. 🥤",
];

function AnimatedOcean() {
    const waves = useMemo(() => [1, 2, 3], []);
    return (
        <div className="absolute bottom-0 left-0 right-0 h-28 sm:h-36 overflow-hidden pointer-events-none z-[2]">
            {waves.map((w) => (
                <div
                    key={w}
                    className="absolute bottom-0 w-[300%] h-full"
                    style={{
                        background: `
              repeating-linear-gradient(
                90deg,
                transparent 0px,
                rgba(26, 115, 232, ${0.08 + w * 0.03}) 15%,
                transparent 30%
              )
            `,
                        animation: `wave-move ${3 + w * 2}s linear infinite ${w % 2 === 0 ? 'reverse' : ''}`,
                        bottom: `${(w - 1) * 10}px`,
                        opacity: 1 - (w - 1) * 0.2,
                    }}
                />
            ))}
            {/* Foam line */}
            <div
                className="absolute bottom-[25px] sm:bottom-[35px] w-full h-[2px]"
                style={{
                    background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.1), transparent, rgba(255,255,255,0.05), transparent)',
                }}
            />
        </div>
    );
}

function FloatingStars() {
    const stars = useMemo(() =>
        Array.from({ length: 20 }, (_, i) => ({
            id: i,
            x: Math.random() * 100,
            y: Math.random() * 40,
            size: 1 + Math.random() * 2,
            delay: Math.random() * 5,
            duration: 2 + Math.random() * 3,
        })), []);

    return (
        <div className="absolute inset-0 pointer-events-none">
            {stars.map((s) => (
                <motion.div
                    key={s.id}
                    className="absolute rounded-full bg-white"
                    style={{ left: `${s.x}%`, top: `${s.y}%`, width: s.size, height: s.size }}
                    animate={{ opacity: [0.1, 0.6, 0.1] }}
                    transition={{ duration: s.duration, repeat: Infinity, delay: s.delay }}
                />
            ))}
        </div>
    );
}

export default function WaitingScreen() {
    const crewCount = useGameStore((s) => s.crewCount);
    const nickname = useGameStore((s) => s.nickname);
    const [factIndex, setFactIndex] = useState(0);

    useEffect(() => {
        const interval = setInterval(() => {
            setFactIndex((prev) => (prev + 1) % onePieceFacts.length);
        }, 6000);
        return () => clearInterval(interval);
    }, []);

    return (
        <div className="min-h-[100dvh] flex flex-col items-center justify-center px-4 py-16 sm:p-6 relative overflow-hidden">
            {/* Stars */}
            <FloatingStars />

            {/* Animated waves at bottom */}
            <AnimatedOcean />

            {/* Animated sailing ship */}
            <motion.div
                className="text-7xl sm:text-8xl md:text-9xl lg:text-[10rem] mb-4 sm:mb-6"
                initial={{ x: -300, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                transition={{ duration: 1.5, ease: 'easeOut' }}
            >
                <motion.span
                    className="inline-block"
                    animate={{
                        y: [0, -10, 0, 10, 0],
                        rotate: [0, 3, 0, -3, 0],
                    }}
                    transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
                >
                    ⛵
                </motion.span>
            </motion.div>

            {/* Welcome */}
            <motion.div
                className="text-center mb-6 sm:mb-8 relative z-10"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5 }}
            >
                <h2
                    className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-bold mb-2"
                    style={{ fontFamily: 'var(--font-pirata)' }}
                >
                    <motion.span
                        className="text-straw-hat inline-block"
                        animate={{ textShadow: ['0 0 10px rgba(245,197,24,0)', '0 0 20px rgba(245,197,24,0.5)', '0 0 10px rgba(245,197,24,0)'] }}
                        transition={{ duration: 3, repeat: Infinity }}
                    >
                        Welcome aboard, {nickname}!
                    </motion.span>
                </h2>
                <p className="text-gray-400 text-sm sm:text-base lg:text-lg">
                    Waiting for the Captain to start the voyage...
                </p>
            </motion.div>

            {/* Crew Count — Big animated number */}
            <motion.div
                className="bg-black/40 backdrop-blur-xl border border-white/10 rounded-2xl sm:rounded-3xl p-5 sm:p-8 lg:p-10 mb-6 sm:mb-8 text-center min-w-[200px] sm:min-w-[280px] lg:min-w-[340px] relative overflow-hidden"
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.8 }}
            >
                {/* Glow ring behind count */}
                <motion.div
                    className="absolute inset-0 rounded-2xl sm:rounded-3xl"
                    animate={{
                        boxShadow: [
                            'inset 0 0 30px rgba(245,197,24,0.05)',
                            'inset 0 0 60px rgba(245,197,24,0.15)',
                            'inset 0 0 30px rgba(245,197,24,0.05)',
                        ],
                    }}
                    transition={{ duration: 3, repeat: Infinity }}
                />

                <p className="text-gray-400 text-xs sm:text-sm lg:text-base uppercase tracking-wider mb-1 relative z-10">
                    Crew Members
                </p>
                <AnimatePresence mode="wait">
                    <motion.p
                        className="text-5xl sm:text-6xl md:text-7xl lg:text-8xl font-bold text-straw-hat relative z-10"
                        key={crewCount}
                        initial={{ scale: 2, opacity: 0, y: 10 }}
                        animate={{ scale: 1, opacity: 1, y: 0 }}
                        exit={{ scale: 0.5, opacity: 0 }}
                        transition={{ type: 'spring', stiffness: 300, damping: 15 }}
                        style={{ fontFamily: 'var(--font-pirata)' }}
                    >
                        {crewCount}
                    </motion.p>
                </AnimatePresence>
                <p className="text-gray-500 text-xs mt-1 relative z-10">pirates have joined</p>
            </motion.div>

            {/* Random Fact — animated card */}
            <motion.div
                className="max-w-xs sm:max-w-lg lg:max-w-2xl bg-black/30 backdrop-blur-sm border border-white/5 rounded-xl p-3 sm:p-4 lg:p-5 text-center relative z-10"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 1.2 }}
            >
                <p className="text-xs text-gray-500 uppercase tracking-wider mb-2">📜 Did you know?</p>
                <AnimatePresence mode="wait">
                    <motion.p
                        key={factIndex}
                        className="text-xs sm:text-sm lg:text-base text-gray-300"
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        transition={{ duration: 0.5 }}
                    >
                        {onePieceFacts[factIndex]}
                    </motion.p>
                </AnimatePresence>
            </motion.div>

            {/* Decorative compass */}
            <motion.div
                className="absolute top-14 sm:top-8 right-4 sm:right-8 text-3xl sm:text-4xl opacity-20"
                animate={{ rotate: 360 }}
                transition={{ duration: 20, repeat: Infinity, ease: 'linear' }}
            >
                🧭
            </motion.div>

            {/* Pulsing dots to show "loading" */}
            <motion.div
                className="flex gap-1.5 mt-6 relative z-10"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 1.5 }}
            >
                {[0, 1, 2].map((i) => (
                    <motion.div
                        key={i}
                        className="w-2 h-2 rounded-full bg-straw-hat/50"
                        animate={{ opacity: [0.3, 1, 0.3], scale: [0.8, 1.2, 0.8] }}
                        transition={{ duration: 1.5, repeat: Infinity, delay: i * 0.3 }}
                    />
                ))}
            </motion.div>
        </div>
    );
}
