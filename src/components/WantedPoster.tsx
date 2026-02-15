'use client';

import { useEffect, useState } from 'react';
import { motion, useMotionValue, useTransform, animate } from 'framer-motion';

interface WantedPosterProps {
    name: string;
    score: number;
    rank: number;
    devilFruit: string;
    delay?: number;
    size?: 'large' | 'medium' | 'compact';
}

function AnimatedBounty({ value, delay = 0 }: { value: number; delay?: number }) {
    const motionValue = useMotionValue(0);
    const display = useTransform(motionValue, (latest) =>
        Math.floor(latest).toLocaleString()
    );
    const [displayValue, setDisplayValue] = useState('0');

    useEffect(() => {
        const timeout = setTimeout(() => {
            const controls = animate(motionValue, value, {
                duration: 2,
                ease: 'easeOut',
            });
            return () => controls.stop();
        }, delay);
        return () => clearTimeout(timeout);
    }, [value, delay, motionValue]);

    useEffect(() => {
        const unsubscribe = display.on('change', (v) => setDisplayValue(v));
        return unsubscribe;
    }, [display]);

    return <span>{displayValue}</span>;
}

// Size presets
const sizeConfig = {
    large: {
        wrapper: 'w-[260px] sm:w-[280px] md:w-[300px]',
        padding: 'p-4 sm:p-5',
        title: 'text-2xl sm:text-3xl',
        avatar: 'h-28 sm:h-32 md:h-36',
        avatarEmoji: 'text-6xl sm:text-7xl',
        name: 'text-xl sm:text-2xl',
        bounty: 'text-xl sm:text-2xl',
        rankBadge: 'w-7 h-7 sm:w-8 sm:h-8 text-xs',
        showDetails: true,
    },
    medium: {
        wrapper: 'w-[200px] sm:w-[220px] md:w-[240px]',
        padding: 'p-3 sm:p-4',
        title: 'text-xl sm:text-2xl',
        avatar: 'h-20 sm:h-24 md:h-28',
        avatarEmoji: 'text-4xl sm:text-5xl',
        name: 'text-base sm:text-lg md:text-xl',
        bounty: 'text-base sm:text-lg md:text-xl',
        rankBadge: 'w-6 h-6 sm:w-7 sm:h-7 text-[10px] sm:text-xs',
        showDetails: true,
    },
    compact: {
        wrapper: 'w-full max-w-[170px]',
        padding: 'p-2.5 sm:p-3',
        title: 'text-base sm:text-lg',
        avatar: 'h-14 sm:h-16',
        avatarEmoji: 'text-2xl sm:text-3xl',
        name: 'text-sm sm:text-base',
        bounty: 'text-sm sm:text-base',
        rankBadge: 'w-5 h-5 text-[8px]',
        showDetails: false,
    },
};

export default function WantedPoster({ name, score, rank, devilFruit, delay = 0, size = 'medium' }: WantedPosterProps) {
    const isKing = rank === 1;
    const bountyValue = score * 1_000_000;
    const config = sizeConfig[size];

    const fruitEmoji = {
        gomu: '🫧',
        mera: '🔥',
        ope: '💠',
    }[devilFruit] || '🏴‍☠️';

    return (
        <motion.div
            className={`relative ${isKing ? 'animate-glow-pulse' : ''}`}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay, duration: 0.5, ease: 'easeOut' }}
        >
            {/* King Crown */}
            {isKing && size !== 'compact' && (
                <motion.div
                    className="absolute -top-7 sm:-top-9 left-1/2 -translate-x-1/2 text-3xl sm:text-4xl z-10"
                    initial={{ y: -30, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    transition={{ delay: delay + 0.6, type: 'spring', stiffness: 200 }}
                >
                    👑
                </motion.div>
            )}

            <div
                className={`relative parchment-bg rounded-sm text-center ${config.wrapper} ${config.padding}
                    ${isKing ? 'ring-2 sm:ring-4 ring-yellow-400/50' : ''}`}
                style={{ border: '3px solid #8B4513' }}
            >
                {/* WANTED header */}
                <div className={size === 'compact' ? 'mb-1' : 'mb-2 sm:mb-3'}>
                    <h3
                        className={`font-black tracking-[0.2em] ${config.title}`}
                        style={{ fontFamily: 'var(--font-pirata)', color: '#3d2612' }}
                    >
                        WANTED
                    </h3>
                    <div className="w-full h-[2px] bg-ink-brown/30 mt-0.5" />
                </div>

                {/* Avatar area */}
                <div
                    className={`w-full rounded-sm flex items-center justify-center relative overflow-hidden ${config.avatar}
                        ${size === 'compact' ? 'mb-1' : 'mb-2 sm:mb-3'}`}
                    style={{
                        backgroundColor: '#e8dcc0',
                        border: '2px solid rgba(139, 69, 19, 0.3)',
                    }}
                >
                    <span className={config.avatarEmoji}>{fruitEmoji}</span>
                    {/* Rank badge */}
                    <div
                        className={`absolute top-1 right-1 rounded-full flex items-center justify-center font-black ${config.rankBadge}`}
                        style={{
                            backgroundColor: isKing ? '#f5c518' : rank <= 3 ? '#cd7f32' : '#888',
                            color: isKing ? '#000' : '#fff',
                            border: '2px solid rgba(0,0,0,0.2)',
                        }}
                    >
                        #{rank}
                    </div>
                </div>

                {/* DEAD OR ALIVE */}
                {config.showDetails && (
                    <p className="text-[9px] sm:text-[10px] tracking-[0.3em] mb-0.5" style={{ color: '#8B4513' }}>
                        DEAD OR ALIVE
                    </p>
                )}

                {/* Name */}
                <h4
                    className={`font-bold truncate px-1 ${config.name} ${size === 'compact' ? 'mb-0.5' : 'mb-1.5 sm:mb-2'}`}
                    style={{ fontFamily: 'var(--font-pirata)', color: '#3d2612' }}
                >
                    {name}
                </h4>

                {/* Bounty */}
                <div className={size === 'compact' ? 'mb-0.5' : 'mb-1.5 sm:mb-2'}>
                    <div className="flex items-baseline justify-center gap-0.5">
                        <span className="text-[10px] sm:text-xs" style={{ color: '#8B4513' }}>฿</span>
                        <p
                            className={`font-black tabular-nums ${config.bounty}`}
                            style={{ color: '#3d2612', fontFamily: 'var(--font-inter)' }}
                        >
                            <AnimatedBounty value={bountyValue} delay={delay * 1000 + 800} />
                        </p>
                    </div>
                    {config.showDetails && (
                        <p className="text-[9px] sm:text-[10px] tracking-wider" style={{ color: '#8B4513' }}>
                            — BERRIES —
                        </p>
                    )}
                </div>

                {/* Score */}
                <p className={`${size === 'compact' ? 'text-[8px]' : 'text-[9px] sm:text-[10px]'}`} style={{ color: 'rgba(61, 38, 18, 0.6)' }}>
                    ({score} pts)
                </p>

                {/* Footer - only on larger sizes */}
                {config.showDetails && (
                    <>
                        <div className="w-full h-[1px] bg-ink-brown/20 my-1.5 sm:my-2" />
                        <p
                            className="text-[6px] sm:text-[7px] leading-relaxed italic"
                            style={{ color: 'rgba(61, 38, 18, 0.5)' }}
                        >
                            KONO SAKUHIN HA FICTION DETHUNODE
                            JITSUZAI NO JINBUTSU • DANTAI • JIKEN
                            NADO NIHA ISSAI KANKEI ARIMASEN.
                        </p>
                    </>
                )}

                {/* Marine seal watermark */}
                {size === 'large' && (
                    <div
                        className="absolute bottom-6 sm:bottom-8 right-3 sm:right-4 w-10 h-10 sm:w-12 sm:h-12 rounded-full opacity-10 flex items-center justify-center text-xl sm:text-2xl"
                        style={{ border: '2px solid #8B4513' }}
                    >
                        ⚓
                    </div>
                )}
            </div>
        </motion.div>
    );
}
