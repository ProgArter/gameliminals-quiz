'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { useGameStore } from '@/store/useGameStore';

export default function AnswerFeedback() {
    const answerResult = useGameStore((s) => s.answerResult);
    const currentQuestion = useGameStore((s) => s.currentQuestion);
    const selectedAnswer = useGameStore((s) => s.selectedAnswer);
    const devilFruit = useGameStore((s) => s.devilFruit);

    const fruitReaction = {
        gomu: { correct: '🫧', wrong: '😵‍💫', power: 'Gomu Gomu no...' },
        mera: { correct: '🔥', wrong: '💨', power: 'Hiken!' },
        ope: { correct: '💠', wrong: '🩹', power: 'ROOM!' },
    };
    const reaction = fruitReaction[devilFruit || 'gomu'];

    if (!answerResult || !currentQuestion) return null;

    return (
        <div className="min-h-[100dvh] flex flex-col items-center justify-center px-4 py-16 relative">
            <AnimatePresence mode="wait">
                {answerResult.correct ? (
                    <motion.div
                        key="correct"
                        className="text-center"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                    >
                        {/* DON! text slam */}
                        <motion.div
                            className="relative mb-6 sm:mb-8"
                            initial={{ scale: 6, rotate: -15, opacity: 0 }}
                            animate={{ scale: 1, rotate: 0, opacity: 1 }}
                            transition={{
                                type: 'spring',
                                stiffness: 180,
                                damping: 12,
                                mass: 2,
                            }}
                        >
                            <h1
                                className="text-7xl sm:text-8xl md:text-9xl lg:text-[10rem] font-black select-none"
                                style={{
                                    fontFamily: 'var(--font-pirata)',
                                    color: '#f5c518',
                                    textShadow: '4px 4px 0 #000, -2px -2px 0 #000, 2px -2px 0 #000, -2px 2px 0 #000, 0 0 40px rgba(245,197,24,0.5)',
                                    WebkitTextStroke: '3px #000',
                                }}
                            >
                                DON!
                            </h1>
                            {/* Impact lines */}
                            {Array.from({ length: 12 }).map((_, i) => (
                                <motion.div
                                    key={i}
                                    className="absolute top-1/2 left-1/2 h-0.5 sm:h-1 bg-gradient-to-r from-yellow-400/80 to-transparent origin-left"
                                    style={{ rotate: `${i * 30}deg` }}
                                    animate={{ width: ['0px', '150px', '100px'], opacity: [1, 0.6] }}
                                    transition={{ delay: 0.3, duration: 0.5 }}
                                />
                            ))}
                            {/* Shockwave ring */}
                            <motion.div
                                className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-yellow-400/30"
                                initial={{ width: 0, height: 0, opacity: 1 }}
                                animate={{ width: 400, height: 400, opacity: 0 }}
                                transition={{ delay: 0.2, duration: 0.8 }}
                            />
                        </motion.div>

                        {/* Fruit power reaction */}
                        <motion.div
                            className="flex items-center gap-3 mb-4 sm:mb-6"
                            initial={{ opacity: 0, scale: 0.5 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{ delay: 0.6, type: 'spring' }}
                        >
                            <span className="text-3xl sm:text-4xl lg:text-5xl">{reaction.correct}</span>
                            <span className="text-base sm:text-lg lg:text-xl font-bold text-yellow-300/70" style={{ fontFamily: 'var(--font-pirata)' }}>
                                {reaction.power}
                            </span>
                            <span className="text-3xl sm:text-4xl lg:text-5xl">{reaction.correct}</span>
                        </motion.div>

                        {/* Score info */}
                        <motion.div
                            initial={{ opacity: 0, y: 30 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.5 }}
                            className="space-y-2 sm:space-y-3"
                        >
                            <p className="text-green-400 text-lg sm:text-xl lg:text-2xl font-bold">✨ Correct!</p>
                            <motion.p
                                className="text-3xl sm:text-4xl lg:text-5xl font-bold text-straw-hat"
                                style={{ fontFamily: 'var(--font-pirata)' }}
                                initial={{ scale: 0 }}
                                animate={{ scale: 1 }}
                                transition={{ delay: 0.7, type: 'spring', stiffness: 300 }}
                            >
                                +{answerResult.points_earned} pts
                            </motion.p>
                            {answerResult.time_bonus > 0 && (
                                <motion.p
                                    className="text-cyan-400 text-xs sm:text-sm"
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                    transition={{ delay: 0.9 }}
                                >
                                    ⚡ Speed Bonus: +{answerResult.time_bonus}
                                </motion.p>
                            )}
                            {answerResult.haki_activated && (
                                <motion.div
                                    className="inline-block bg-red-500/20 border border-red-500/40 rounded-xl px-4 py-2 mt-2"
                                    initial={{ scale: 0 }}
                                    animate={{ scale: 1 }}
                                    transition={{ delay: 1, type: 'spring' }}
                                >
                                    <motion.p
                                        className="text-red-400 text-sm sm:text-base font-bold"
                                        animate={{ opacity: [1, 0.5, 1] }}
                                        transition={{ repeat: Infinity, duration: 0.8 }}
                                    >
                                        🔴 HAKI x1.5 MULTIPLIER!
                                    </motion.p>
                                </motion.div>
                            )}
                        </motion.div>
                    </motion.div>
                ) : (
                    <motion.div
                        key="incorrect"
                        className="text-center"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                    >
                        {/* Funny face */}
                        <motion.div
                            className="text-7xl sm:text-8xl lg:text-9xl mb-4 sm:mb-6"
                            initial={{ scale: 0, rotate: -30 }}
                            animate={{ scale: 1, rotate: 0 }}
                            transition={{ type: 'spring', stiffness: 200, damping: 10 }}
                        >
                            {reaction.wrong}
                        </motion.div>

                        {/* Sinking ship */}
                        <motion.div
                            className="text-4xl sm:text-5xl lg:text-6xl mb-4 sm:mb-6"
                            initial={{ y: 0, opacity: 1, rotate: 0 }}
                            animate={{ y: 80, opacity: 0, rotate: 20 }}
                            transition={{ delay: 0.5, duration: 1.5, ease: 'easeIn' }}
                        >
                            🚢
                        </motion.div>

                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.3 }}
                            className="space-y-2"
                        >
                            <p className="text-red-400 text-lg sm:text-xl lg:text-2xl font-bold">Wrong answer!</p>
                            <p className="text-gray-400 text-xs sm:text-sm">
                                Correct answer:{' '}
                                <span className="text-green-400 font-bold">
                                    {currentQuestion.options[currentQuestion.correctOption]}
                                </span>
                            </p>
                            {selectedAnswer !== null && (
                                <p className="text-gray-500 text-xs">
                                    You picked: {currentQuestion.options[selectedAnswer]}
                                </p>
                            )}
                            <p className="text-gray-500 text-xs sm:text-sm mt-3">Streak reset to 0 💔</p>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}
