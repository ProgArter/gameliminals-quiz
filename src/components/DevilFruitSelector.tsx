'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import type { DevilFruit } from '@/store/useGameStore';

interface DevilFruitSelectorProps {
    onSelect: (fruit: DevilFruit) => void;
}

const fruits = [
    {
        id: 'gomu' as DevilFruit,
        name: 'Gomu Gomu no Mi',
        type: 'Paramecia',
        description: 'Rubbery powers! Your UI stretches and bounces.',
        emoji: '🫧',
        color: 'from-pink-500 to-rose-600',
        glowColor: 'rgba(236, 72, 153, 0.4)',
        borderColor: 'border-pink-500',
        bgHover: 'hover:bg-pink-500/10',
    },
    {
        id: 'mera' as DevilFruit,
        name: 'Mera Mera no Mi',
        type: 'Logia',
        description: 'Fire powers! Burning embers follow your actions.',
        emoji: '🔥',
        color: 'from-orange-500 to-red-600',
        glowColor: 'rgba(249, 115, 22, 0.4)',
        borderColor: 'border-orange-500',
        bgHover: 'hover:bg-orange-500/10',
    },
    {
        id: 'ope' as DevilFruit,
        name: 'Ope Ope no Mi',
        type: 'Paramecia',
        description: 'Room powers! A blue dome scans on every interaction.',
        emoji: '💠',
        color: 'from-cyan-400 to-blue-600',
        glowColor: 'rgba(6, 182, 212, 0.4)',
        borderColor: 'border-cyan-400',
        bgHover: 'hover:bg-cyan-400/10',
    },
];

// Variant-specific spring configs per fruit
const springConfigs = {
    gomu: { duration: 0.8, ease: "backOut" as const },
    mera: { type: 'spring' as const, stiffness: 300, damping: 20 },
    ope: { type: 'spring' as const, stiffness: 200, damping: 15 },
};

export default function DevilFruitSelector({ onSelect }: DevilFruitSelectorProps) {
    const [hoveredFruit, setHoveredFruit] = useState<DevilFruit | null>(null);
    const [selectedFruit, setSelectedFruit] = useState<DevilFruit | null>(null);

    const handleSelect = (fruitId: DevilFruit) => {
        setSelectedFruit(fruitId);
        setTimeout(() => onSelect(fruitId), 800);
    };

    return (
        <div className="w-full max-w-5xl mx-auto px-4">
            <motion.h2
                className="text-3xl md:text-4xl lg:text-5xl font-bold text-center mb-2"
                style={{ fontFamily: 'var(--font-pirata)' }}
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
            >
                <span className="bg-gradient-to-r from-yellow-400 to-amber-500 bg-clip-text text-transparent">
                    Choose Your Devil Fruit
                </span>
            </motion.h2>
            <motion.p
                className="text-center text-gray-400 mb-8 text-sm lg:text-base"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.3 }}
            >
                This decides your powers for the rest of the voyage!
            </motion.p>

            <div className="flex flex-wrap justify-center gap-4 sm:gap-6 lg:gap-8 max-w-5xl mx-auto">
                {fruits.map((fruit, index) => (
                    <motion.button
                        key={fruit.id}
                        className={`relative p-5 sm:p-6 lg:p-8 rounded-2xl border-2 ${fruit.borderColor} ${fruit.bgHover}
              bg-sea-deep/80 backdrop-blur-sm cursor-pointer transition-colors
              w-full sm:max-w-[320px] lg:max-w-[360px] flex-1 min-w-[280px]
              ${selectedFruit === fruit.id ? 'ring-4 ring-white/30' : ''}
              ${selectedFruit && selectedFruit !== fruit.id ? 'opacity-30' : ''}`}
                        initial={{ opacity: 0, y: 40 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.2 + index * 0.15, duration: 0.5 }}
                        whileHover={{
                            scale: fruit.id === 'gomu' ? 1.08 : 1.05,
                            transition: springConfigs[fruit.id],
                        }}
                        whileTap={{
                            scale: fruit.id === 'gomu' ? 0.85 : 0.95,
                            transition: springConfigs[fruit.id],
                        }}
                        onHoverStart={() => setHoveredFruit(fruit.id)}
                        onHoverEnd={() => setHoveredFruit(null)}
                        onClick={() => handleSelect(fruit.id)}
                        disabled={selectedFruit !== null}
                        style={{
                            boxShadow: hoveredFruit === fruit.id
                                ? `0 0 30px ${fruit.glowColor}, 0 0 60px ${fruit.glowColor}`
                                : '0 4px 20px rgba(0,0,0,0.3)',
                        }}
                    >
                        {/* Fruit-specific background effects */}
                        <AnimatePresence>
                            {(hoveredFruit === fruit.id || selectedFruit === fruit.id) && fruit.id === 'mera' && (
                                <motion.div
                                    className="absolute inset-0 rounded-2xl overflow-hidden pointer-events-none"
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                    exit={{ opacity: 0 }}
                                >
                                    {Array.from({ length: 8 }).map((_, i) => (
                                        <motion.div
                                            key={i}
                                            className="absolute w-2 h-2 rounded-full bg-orange-400"
                                            style={{
                                                left: `${20 + Math.random() * 60}%`,
                                                bottom: '10%',
                                                boxShadow: '0 0 8px #ff6b00',
                                            }}
                                            animate={{
                                                y: [-10, -80],
                                                opacity: [1, 0],
                                                scale: [1, 0.3],
                                            }}
                                            transition={{
                                                duration: 1 + Math.random(),
                                                repeat: Infinity,
                                                delay: Math.random() * 0.5,
                                            }}
                                        />
                                    ))}
                                </motion.div>
                            )}
                            {(hoveredFruit === fruit.id || selectedFruit === fruit.id) && fruit.id === 'ope' && (
                                <motion.div
                                    className="absolute inset-0 rounded-2xl overflow-hidden pointer-events-none flex items-center justify-center"
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                    exit={{ opacity: 0 }}
                                >
                                    <motion.div
                                        className="w-4 h-4 rounded-full border border-cyan-400"
                                        animate={{
                                            width: ['16px', '300px'],
                                            height: ['16px', '300px'],
                                            opacity: [0.6, 0],
                                        }}
                                        transition={{
                                            duration: 1.5,
                                            repeat: Infinity,
                                        }}
                                        style={{
                                            boxShadow: '0 0 15px rgba(6, 182, 212, 0.3)',
                                        }}
                                    />
                                </motion.div>
                            )}
                        </AnimatePresence>

                        {/* Content */}
                        <div className="relative z-10">
                            <motion.div
                                className="text-5xl lg:text-7xl mb-3 lg:mb-4"
                                animate={
                                    (hoveredFruit === fruit.id || selectedFruit === fruit.id) && fruit.id === 'gomu'
                                        ? { scale: [1, 1.3, 0.9, 1.15, 1], rotate: [0, -5, 5, -3, 0] }
                                        : {}
                                }
                                transition={springConfigs.gomu}
                            >
                                {fruit.emoji}
                            </motion.div>
                            <h3
                                className={`text-xl lg:text-2xl font-bold bg-gradient-to-r ${fruit.color} bg-clip-text text-transparent mb-1`}
                                style={{ fontFamily: 'var(--font-pirata)' }}
                            >
                                {fruit.name}
                            </h3>
                            <p className="text-xs lg:text-sm text-gray-400 uppercase tracking-wider mb-2">{fruit.type}</p>
                            <p className="text-sm lg:text-base text-gray-300">{fruit.description}</p>
                        </div>

                        {/* Selected checkmark */}
                        <AnimatePresence>
                            {selectedFruit === fruit.id && (
                                <motion.div
                                    className="absolute top-3 right-3 w-8 h-8 rounded-full bg-green-500 flex items-center justify-center"
                                    initial={{ scale: 0 }}
                                    animate={{ scale: 1 }}
                                    transition={{ type: 'spring', stiffness: 500, damping: 15 }}
                                >
                                    <span className="text-white text-lg">✓</span>
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </motion.button>
                ))}
            </div>
        </div>
    );
}
