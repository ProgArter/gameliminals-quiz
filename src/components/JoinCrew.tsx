'use client';

import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import DevilFruitSelector from './DevilFruitSelector';
import type { DevilFruit } from '@/store/useGameStore';

interface JoinCrewProps {
    onJoin: (nickname: string, devilFruit: DevilFruit) => Promise<string | null>;
}

// Animated One Piece emojis floating around
function FloatingEmojis() {
    const emojis = useMemo(() => ['⚓', '🏴‍☠️', '⛵', '🗡️', '💎', '🌊', '🦜', '🍖', '🔥', '💀', '🧭', '🎯'], []);
    const items = useMemo(() =>
        emojis.map((emoji, i) => ({
            emoji,
            x: 5 + (i / emojis.length) * 90,
            y: Math.random() * 80,
            size: 16 + Math.random() * 20,
            duration: 6 + Math.random() * 8,
            delay: Math.random() * 4,
        })), [emojis]);

    return (
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
            {items.map((item, i) => (
                <motion.div
                    key={i}
                    className="absolute"
                    style={{
                        left: `${item.x}%`,
                        top: `${item.y}%`,
                        fontSize: item.size,
                        filter: 'blur(0.5px)',
                    }}
                    animate={{
                        y: [0, -20, 0, 20, 0],
                        x: [0, 15, -15, 10, 0],
                        rotate: [0, 10, -10, 5, 0],
                        opacity: [0.15, 0.3, 0.15],
                    }}
                    transition={{
                        duration: item.duration,
                        repeat: Infinity,
                        delay: item.delay,
                        ease: 'easeInOut',
                    }}
                >
                    {item.emoji}
                </motion.div>
            ))}
        </div>
    );
}

export default function JoinCrew({ onJoin }: JoinCrewProps) {
    const [nickname, setNickname] = useState('');
    const [step, setStep] = useState<'name' | 'fruit'>('name');
    const [isJoining, setIsJoining] = useState(false);
    const [error, setError] = useState('');

    const handleNameSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (nickname.trim().length < 2) {
            setError('Name must be at least 2 characters!');
            return;
        }
        if (nickname.trim().length > 20) {
            setError('Name must be 20 characters or less!');
            return;
        }
        setError('');
        setStep('fruit');
    };

    const handleFruitSelect = async (fruit: DevilFruit) => {
        setIsJoining(true);
        const id = await onJoin(nickname.trim(), fruit);
        if (!id) {
            setError('Failed to join. Try again!');
            setIsJoining(false);
        }
    };

    return (
        <div className="min-h-[100dvh] flex flex-col items-center justify-center px-4 py-16 sm:p-6 relative">
            {/* Floating One Piece emojis */}
            <FloatingEmojis />

            {/* Title with stagger animation */}
            <motion.div
                className="text-center mb-6 sm:mb-10 relative z-10"
                initial={{ opacity: 0, y: -30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, ease: 'easeOut' }}
            >
                {/* Skull and crossbones decoration */}
                <motion.div
                    className="text-4xl sm:text-5xl mb-3"
                    animate={{ rotate: [0, -5, 5, 0], scale: [1, 1.1, 1] }}
                    transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
                >
                    ☠️
                </motion.div>

                <h1
                    className="text-5xl sm:text-6xl md:text-7xl lg:text-8xl font-bold mb-2 sm:mb-3"
                    style={{ fontFamily: 'var(--font-pirata)' }}
                >
                    <motion.span
                        className="bg-gradient-to-r from-yellow-300 via-amber-400 to-yellow-500 bg-clip-text text-transparent"
                        style={{
                            textShadow: '0 0 40px rgba(245, 197, 24, 0.3)',
                            filter: 'drop-shadow(0 4px 8px rgba(0,0,0,0.5))',
                        }}
                        animate={{
                            backgroundPosition: ['0% 50%', '100% 50%', '0% 50%'],
                        }}
                        transition={{ duration: 4, repeat: Infinity, ease: 'linear' }}
                    >
                        Grand Line Quiz
                    </motion.span>
                </h1>

                <motion.p
                    className="text-gray-400 text-sm sm:text-base lg:text-lg"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.6 }}
                >
                    Set sail on an adventure of knowledge! 🏴‍☠️
                </motion.p>

                {/* Animated underline */}
                <motion.div
                    className="mx-auto mt-3 h-0.5 bg-gradient-to-r from-transparent via-yellow-500/60 to-transparent"
                    initial={{ width: 0 }}
                    animate={{ width: '80%' }}
                    transition={{ delay: 0.8, duration: 1 }}
                />
            </motion.div>

            <AnimatePresence mode="wait">
                {step === 'name' && (
                    <motion.form
                        key="name-step"
                        className="w-full max-w-sm sm:max-w-md lg:max-w-lg relative z-10"
                        onSubmit={handleNameSubmit}
                        initial={{ opacity: 0, y: 40, scale: 0.95 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: -30, scale: 0.95 }}
                        transition={{ duration: 0.5 }}
                    >
                        <motion.div
                            className="bg-black/40 backdrop-blur-xl border border-white/10 rounded-2xl sm:rounded-3xl p-6 sm:p-8 lg:p-10 shadow-2xl"
                            style={{
                                boxShadow: '0 25px 60px rgba(0,0,0,0.4), 0 0 1px rgba(255,255,255,0.1)',
                            }}
                            whileHover={{ boxShadow: '0 25px 60px rgba(0,0,0,0.4), 0 0 40px rgba(245,197,24,0.1)' }}
                        >
                            <h2
                                className="text-xl sm:text-2xl lg:text-3xl font-bold text-center mb-5 sm:mb-6"
                                style={{ fontFamily: 'var(--font-pirata)' }}
                            >
                                <span className="text-straw-hat">Join the Crew!</span>
                            </h2>

                            <div className="mb-5 sm:mb-6">
                                <label className="block text-gray-400 text-xs sm:text-sm mb-2 uppercase tracking-wider">
                                    Your Pirate Name
                                </label>
                                <motion.input
                                    type="text"
                                    value={nickname}
                                    onChange={(e) => setNickname(e.target.value)}
                                    placeholder="e.g. Monkey D. Student"
                                    className="w-full px-4 py-3 sm:py-3.5 lg:py-4 rounded-xl bg-white/5 border border-white/15 text-white
                    placeholder-gray-500 focus:outline-none focus:border-straw-hat focus:ring-2
                    focus:ring-straw-hat/30 transition-all text-base sm:text-lg lg:text-xl"
                                    style={{ boxShadow: 'inset 0 2px 4px rgba(0,0,0,0.3)' }}
                                    maxLength={20}
                                    autoFocus
                                    whileFocus={{ borderColor: '#f5c518', scale: 1.01 }}
                                />
                                <AnimatePresence>
                                    {error && (
                                        <motion.p
                                            className="text-red-400 text-xs sm:text-sm mt-2"
                                            initial={{ opacity: 0, y: -5 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            exit={{ opacity: 0 }}
                                        >
                                            ⚠️ {error}
                                        </motion.p>
                                    )}
                                </AnimatePresence>
                            </div>

                            <motion.button
                                type="submit"
                                className="w-full py-3 sm:py-3.5 lg:py-4 rounded-xl bg-gradient-to-r from-yellow-500 to-amber-600
                  text-black font-bold text-base sm:text-lg lg:text-xl uppercase tracking-wider
                  hover:from-yellow-400 hover:to-amber-500 transition-all cursor-pointer
                  shadow-lg shadow-yellow-500/20"
                                whileHover={{ scale: 1.03, boxShadow: '0 0 30px rgba(245,197,24,0.3)' }}
                                whileTap={{ scale: 0.97 }}
                            >
                                Set Sail! ⛵
                            </motion.button>
                        </motion.div>
                    </motion.form>
                )}

                {step === 'fruit' && (
                    <motion.div
                        key="fruit-step"
                        className="relative z-10 w-full"
                        initial={{ opacity: 0, y: 40 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -30 }}
                        transition={{ duration: 0.5 }}
                    >
                        {isJoining ? (
                            <motion.div
                                className="text-center"
                                initial={{ opacity: 0, scale: 0.8 }}
                                animate={{ opacity: 1, scale: 1 }}
                            >
                                <motion.div
                                    className="text-6xl sm:text-7xl mb-4"
                                    animate={{ rotate: 360, scale: [1, 1.2, 1] }}
                                    transition={{ rotate: { duration: 2, repeat: Infinity, ease: 'linear' }, scale: { duration: 1, repeat: Infinity } }}
                                >
                                    ⚓
                                </motion.div>
                                <p className="text-lg sm:text-xl text-straw-hat" style={{ fontFamily: 'var(--font-pirata)' }}>
                                    Joining the crew...
                                </p>
                            </motion.div>
                        ) : (
                            <DevilFruitSelector onSelect={handleFruitSelect} />
                        )}
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}
