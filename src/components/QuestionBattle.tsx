'use client';

import { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useGameStore } from '@/store/useGameStore';

interface QuestionBattleProps {
    onAnswer: (option: number) => void;
}

export default function QuestionBattle({ onAnswer }: QuestionBattleProps) {
    const currentQuestion = useGameStore((s) => s.currentQuestion);
    const selectedAnswer = useGameStore((s) => s.selectedAnswer);
    const hasAnswered = useGameStore((s) => s.hasAnswered);
    const devilFruit = useGameStore((s) => s.devilFruit);
    const questionStartedAt = useGameStore((s) => s.questionStartedAt);
    const currentQuestionIndex = useGameStore((s) => s.currentQuestionIndex);

    const [timeLeft, setTimeLeft] = useState(15);
    const [showQuestion, setShowQuestion] = useState(false);
    const [impact, setImpact] = useState(false);

    // Timer
    useEffect(() => {
        if (!currentQuestion || !questionStartedAt) return;
        setTimeLeft(currentQuestion.timeLimit);
        setShowQuestion(false);
        setImpact(false);

        const showTimeout = setTimeout(() => {
            setShowQuestion(true);
            // Trigger impact shake after drop lands
            setTimeout(() => setImpact(true), 500);
            setTimeout(() => setImpact(false), 900);
        }, 200);

        const timer = setInterval(() => {
            const elapsed = Math.floor((Date.now() - questionStartedAt) / 1000);
            const remaining = Math.max(0, currentQuestion.timeLimit - elapsed);
            setTimeLeft(remaining);
            if (remaining <= 0) clearInterval(timer);
        }, 100);

        return () => {
            clearInterval(timer);
            clearTimeout(showTimeout);
        };
    }, [currentQuestion, questionStartedAt]);

    const getButtonVariant = () => {
        const base = {
            gomu: {
                whileHover: { scale: 1.06 },
                whileTap: { scale: 0.85 },
            },
            mera: {
                whileHover: { scale: 1.04, boxShadow: '0 0 30px rgba(249, 115, 22, 0.4)' },
                whileTap: { scale: 0.94 },
            },
            ope: {
                whileHover: { scale: 1.04, boxShadow: '0 0 30px rgba(6, 182, 212, 0.3)' },
                whileTap: { scale: 0.94 },
            },
        };
        return base[devilFruit || 'gomu'];
    };

    const optionColors = [
        { bg: 'from-red-600/90 to-red-700/90', border: 'border-red-500/60', glow: 'rgba(239,68,68,0.2)' },
        { bg: 'from-blue-600/90 to-blue-700/90', border: 'border-blue-500/60', glow: 'rgba(59,130,246,0.2)' },
        { bg: 'from-green-600/90 to-green-700/90', border: 'border-green-500/60', glow: 'rgba(34,197,94,0.2)' },
        { bg: 'from-amber-600/90 to-amber-700/90', border: 'border-amber-500/60', glow: 'rgba(245,158,11,0.2)' },
    ];

    const optionLabels = ['A', 'B', 'C', 'D'];

    const timerPercentage = useMemo(() => {
        if (!currentQuestion) return 100;
        return (timeLeft / currentQuestion.timeLimit) * 100;
    }, [timeLeft, currentQuestion]);

    // Fruit theme config
    const fruitTheme = {
        gomu: {
            color: 'rgba(236,72,153,0.5)',
            gradient: 'linear-gradient(90deg, #ec4899, #f43f5e)',
            border: 'border-pink-500/40',
            glow: '0 0 20px rgba(236,72,153,0.15)',
            emoji: '🫧',
            label: 'Gomu Gomu',
        },
        mera: {
            color: 'rgba(249,115,22,0.5)',
            gradient: 'linear-gradient(90deg, #f97316, #ef4444)',
            border: 'border-orange-500/40',
            glow: '0 0 20px rgba(249,115,22,0.15)',
            emoji: '🔥',
            label: 'Mera Mera',
        },
        ope: {
            color: 'rgba(6,182,212,0.5)',
            gradient: 'linear-gradient(90deg, #06b6d4, #3b82f6)',
            border: 'border-cyan-400/40',
            glow: '0 0 20px rgba(6,182,212,0.15)',
            emoji: '💠',
            label: 'Ope Ope',
        },
    };
    const theme = fruitTheme[devilFruit || 'gomu'];

    if (!currentQuestion) return null;

    const variant = getButtonVariant();
    const isUrgent = timeLeft <= 5;

    return (
        <div className={`min-h-[100dvh] flex flex-col items-center justify-center px-3 py-14 sm:px-4 sm:py-16 relative ${impact ? 'animate-screen-shake' : ''}`}>
            {/* Dramatic timer bar */}
            <motion.div
                className="w-full max-w-lg sm:max-w-2xl lg:max-w-3xl mb-4 sm:mb-6 relative z-10"
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
            >
                <div className="flex items-center gap-2.5 sm:gap-3 mb-1">
                    {/* Fruit indicator */}
                    <span className="text-base sm:text-lg lg:text-xl" title={theme.label}>{theme.emoji}</span>
                    <span className="text-xs text-gray-500 uppercase tracking-wider">
                        Q{currentQuestionIndex + 1}/21
                    </span>
                    <div className="flex-1 h-2.5 sm:h-3 lg:h-3.5 bg-black/40 rounded-full overflow-hidden backdrop-blur-sm border border-white/5">
                        <motion.div
                            className="h-full rounded-full"
                            style={{
                                background: isUrgent
                                    ? 'linear-gradient(90deg, #ef4444, #dc2626)'
                                    : theme.gradient,
                                width: `${timerPercentage}%`,
                                boxShadow: isUrgent ? '0 0 15px rgba(239,68,68,0.5)' : `0 0 10px ${theme.color}`,
                            }}
                            transition={{ duration: 0.1 }}
                        />
                    </div>
                    <motion.span
                        className={`text-sm sm:text-base lg:text-lg font-bold min-w-[2.5rem] text-right ${isUrgent ? 'text-red-400' : 'text-gray-300'}`}
                        animate={isUrgent ? { scale: [1, 1.2, 1] } : {}}
                        transition={{ duration: 0.5, repeat: Infinity }}
                    >
                        {timeLeft}s
                    </motion.span>
                </div>
            </motion.div>

            {/* Question — Poneglyph Drop */}
            <AnimatePresence mode="wait">
                {showQuestion && (
                    <motion.div
                        key={currentQuestion.id}
                        className="w-full max-w-lg sm:max-w-2xl lg:max-w-3xl mb-5 sm:mb-8 relative z-10"
                        initial={{ y: -500, opacity: 0, rotate: -5 }}
                        animate={{ y: 0, opacity: 1, rotate: 0 }}
                        transition={{
                            type: 'spring',
                            stiffness: 100,
                            damping: 14,
                            mass: 2.5,
                        }}
                    >
                        <div
                            className={`bg-gradient-to-b from-gray-800/90 to-gray-900/90 backdrop-blur-md border-2 ${theme.border} rounded-2xl p-5 sm:p-6 md:p-8 lg:p-10 shadow-2xl relative overflow-hidden`}
                            style={{
                                boxShadow: `0 25px 60px rgba(0,0,0,0.5), ${theme.glow}, inset 0 1px 0 rgba(255,255,255,0.05)`,
                            }}
                        >
                            {/* Ancient stone texture */}
                            <div
                                className="absolute inset-0 opacity-10 pointer-events-none"
                                style={{
                                    backgroundImage: `repeating-linear-gradient(
                    0deg, transparent, transparent 2px,
                    rgba(255,255,255,0.03) 2px, rgba(255,255,255,0.03) 4px
                  )`,
                                }}
                            />
                            {/* Impact glow */}
                            <motion.div
                                className="absolute inset-0 rounded-2xl pointer-events-none"
                                initial={{ boxShadow: '0 0 0px rgba(245,197,24,0)' }}
                                animate={{ boxShadow: ['0 0 60px rgba(245,197,24,0.3)', '0 0 0px rgba(245,197,24,0)'] }}
                                transition={{ duration: 1, delay: 0.5 }}
                            />

                            <h2 className="text-lg sm:text-xl md:text-2xl lg:text-3xl font-bold text-white relative z-10 leading-relaxed">
                                {currentQuestion.question}
                            </h2>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Answer options */}
            <div className="w-full max-w-lg sm:max-w-2xl lg:max-w-3xl grid grid-cols-1 sm:grid-cols-2 gap-2.5 sm:gap-3 lg:gap-4 relative z-10">
                {currentQuestion.options.map((option, index) => {
                    const isSelected = selectedAnswer === index;
                    const color = optionColors[index];

                    return (
                        <motion.button
                            key={index}
                            className={`relative p-3.5 sm:p-4 lg:p-5 rounded-xl border-2 text-left transition-all cursor-pointer backdrop-blur-sm
                ${isSelected ? 'ring-2 ring-white/50' : ''}
                ${hasAnswered && !isSelected ? 'opacity-30' : ''}
                bg-gradient-to-br ${color.bg} ${color.border}`}
                            style={{
                                boxShadow: isSelected ? `0 0 25px ${color.glow}` : `0 4px 15px rgba(0,0,0,0.3)`,
                            }}
                            onClick={() => !hasAnswered && timeLeft > 0 && onAnswer(index)}
                            disabled={hasAnswered || timeLeft <= 0}
                            initial={{ opacity: 0, y: 30, scale: 0.9 }}
                            animate={{ opacity: 1, y: 0, scale: 1 }}
                            transition={{ delay: 0.6 + index * 0.1, type: 'spring', stiffness: 200 }}
                            whileHover={!hasAnswered ? variant.whileHover : {}}
                            whileTap={!hasAnswered ? variant.whileTap : {}}
                        >
                            <div className="flex items-center gap-2.5 sm:gap-3">
                                <span className="w-7 h-7 sm:w-8 sm:h-8 lg:w-9 lg:h-9 rounded-lg bg-black/30 flex items-center justify-center text-xs sm:text-sm lg:text-base font-bold shrink-0 border border-white/10">
                                    {optionLabels[index]}
                                </span>
                                <span className="text-sm sm:text-base lg:text-lg font-medium leading-snug">{option}</span>
                            </div>

                            {/* Selected pulse */}
                            {isSelected && (
                                <motion.div
                                    className="absolute inset-0 rounded-xl border-2 border-white/40 pointer-events-none"
                                    animate={{ opacity: [0.5, 1, 0.5] }}
                                    transition={{ duration: 1, repeat: Infinity }}
                                />
                            )}
                        </motion.button>
                    );
                })}
            </div>

            {/* Waiting feedback */}
            <AnimatePresence>
                {hasAnswered && (
                    <motion.div
                        className="mt-4 sm:mt-6 text-center relative z-10"
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                    >
                        <p className="text-gray-400 text-xs sm:text-sm">
                            Answer locked in! Waiting for the Captain... ⚓
                        </p>
                        <motion.div
                            className="flex gap-1.5 justify-center mt-2"
                        >
                            {[0, 1, 2].map((i) => (
                                <motion.div
                                    key={i}
                                    className="w-1.5 h-1.5 rounded-full bg-straw-hat/50"
                                    animate={{ opacity: [0.3, 1, 0.3] }}
                                    transition={{ duration: 1, repeat: Infinity, delay: i * 0.2 }}
                                />
                            ))}
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}
