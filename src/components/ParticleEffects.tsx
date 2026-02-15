'use client';

import { useEffect, useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

// =============================================
// Fire Embers (Mera Mera no Mi)
// =============================================
interface Ember {
    id: number;
    x: number;
    y: number;
    size: number;
    duration: number;
}

export function FireEmbers({ active = true }: { active?: boolean }) {
    const [embers, setEmbers] = useState<Ember[]>([]);

    useEffect(() => {
        if (!active) return;
        const interval = setInterval(() => {
            setEmbers((prev) => {
                const newEmber: Ember = {
                    id: Date.now() + Math.random(),
                    x: Math.random() * 100,
                    y: 80 + Math.random() * 20,
                    size: 3 + Math.random() * 6,
                    duration: 1 + Math.random() * 1.5,
                };
                const updated = [...prev, newEmber].slice(-20);
                return updated;
            });
        }, 150);

        return () => clearInterval(interval);
    }, [active]);

    useEffect(() => {
        const cleanup = setInterval(() => {
            setEmbers((prev) => prev.filter((e) => Date.now() - e.id < 3000));
        }, 1000);
        return () => clearInterval(cleanup);
    }, []);

    if (!active) return null;

    return (
        <div className="pointer-events-none fixed inset-0 overflow-hidden z-10">
            <AnimatePresence>
                {embers.map((ember) => (
                    <motion.div
                        key={ember.id}
                        className="absolute rounded-full"
                        style={{
                            left: `${ember.x}%`,
                            top: `${ember.y}%`,
                            width: ember.size,
                            height: ember.size,
                            background: `radial-gradient(circle, #ff6b00 0%, #ff3300 50%, transparent 100%)`,
                            boxShadow: `0 0 ${ember.size * 2}px #ff6b00, 0 0 ${ember.size * 4}px #ff3300`,
                        }}
                        initial={{ opacity: 1, y: 0, scale: 1 }}
                        animate={{
                            opacity: 0,
                            y: -120,
                            scale: 0,
                            x: (Math.random() - 0.5) * 40,
                        }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: ember.duration, ease: 'easeOut' }}
                    />
                ))}
            </AnimatePresence>
        </div>
    );
}

// =============================================
// Rubber Bouncing Bubbles (Gomu Gomu no Mi)
// =============================================
export function RubberBounce({ active = true }: { active?: boolean }) {
    const bubbles = useMemo(() =>
        Array.from({ length: 15 }, (_, i) => ({
            id: i,
            x: Math.random() * 100,
            size: 6 + Math.random() * 14,
            delay: Math.random() * 5,
            duration: 3 + Math.random() * 4,
        })), []);

    if (!active) return null;

    return (
        <div className="pointer-events-none fixed inset-0 overflow-hidden z-10">
            {bubbles.map((b) => (
                <motion.div
                    key={b.id}
                    className="absolute rounded-full"
                    style={{
                        left: `${b.x}%`,
                        bottom: '-5%',
                        width: b.size,
                        height: b.size,
                        background: 'radial-gradient(circle at 30% 30%, rgba(236,72,153,0.4), rgba(236,72,153,0.1) 60%, transparent)',
                        border: '1px solid rgba(236,72,153,0.25)',
                        boxShadow: '0 0 8px rgba(236,72,153,0.2), inset 0 0 4px rgba(255,255,255,0.1)',
                    }}
                    animate={{
                        y: [0, -window.innerHeight * 0.7, -window.innerHeight * 0.5, -window.innerHeight * 0.9, -window.innerHeight * 1.1],
                        x: [0, Math.sin(b.id) * 30, Math.cos(b.id) * -20, Math.sin(b.id) * 40, 0],
                        scale: [1, 1.3, 0.8, 1.2, 0.6],
                        opacity: [0.5, 0.7, 0.6, 0.4, 0],
                    }}
                    transition={{
                        duration: b.duration,
                        repeat: Infinity,
                        delay: b.delay,
                        ease: 'easeInOut',
                    }}
                />
            ))}
        </div>
    );
}

// =============================================
// Room Pulse (Ope Ope no Mi) — Ambient version
// =============================================
export function RoomPulse({ active = true }: { active?: boolean }) {
    const rings = useMemo(() => [0, 1, 2], []);

    if (!active) return null;

    return (
        <div className="pointer-events-none fixed inset-0 overflow-hidden z-10 flex items-center justify-center">
            {rings.map((i) => (
                <motion.div
                    key={i}
                    className="absolute rounded-full border border-cyan-400/20"
                    style={{
                        boxShadow: '0 0 20px rgba(6,182,212,0.1), inset 0 0 10px rgba(6,182,212,0.05)',
                    }}
                    animate={{
                        width: [0, 600, 1200],
                        height: [0, 600, 1200],
                        opacity: [0.3, 0.15, 0],
                    }}
                    transition={{
                        duration: 4,
                        repeat: Infinity,
                        delay: i * 1.3,
                        ease: 'easeOut',
                    }}
                />
            ))}
            {/* Subtle grid lines */}
            <div
                className="absolute inset-0 opacity-[0.03]"
                style={{
                    backgroundImage: `
            linear-gradient(rgba(6,182,212,0.5) 1px, transparent 1px),
            linear-gradient(90deg, rgba(6,182,212,0.5) 1px, transparent 1px)
          `,
                    backgroundSize: '60px 60px',
                }}
            />
        </div>
    );
}

// =============================================
// Lightning Sparks (Haki Effect)
// =============================================
interface Spark {
    id: number;
    x1: number;
    y1: number;
    x2: number;
    y2: number;
}

export function LightningSparks({ active = false }: { active?: boolean }) {
    const [sparks, setSparks] = useState<Spark[]>([]);

    useEffect(() => {
        if (!active) {
            setSparks([]);
            return;
        }
        const interval = setInterval(() => {
            const newSparks: Spark[] = Array.from({ length: 3 }, (_, i) => ({
                id: Date.now() + i,
                x1: Math.random() * 100,
                y1: Math.random() * 100,
                x2: Math.random() * 100,
                y2: Math.random() * 100,
            }));
            setSparks(newSparks);
        }, 200);

        return () => clearInterval(interval);
    }, [active]);

    if (!active) return null;

    return (
        <svg
            className="pointer-events-none fixed inset-0 w-full h-full z-50"
            style={{ mixBlendMode: 'screen' }}
        >
            <AnimatePresence>
                {sparks.map((spark) => (
                    <motion.line
                        key={spark.id}
                        x1={`${spark.x1}%`}
                        y1={`${spark.y1}%`}
                        x2={`${spark.x2}%`}
                        y2={`${spark.y2}%`}
                        stroke="#dc2626"
                        strokeWidth="2"
                        initial={{ opacity: 1, pathLength: 0 }}
                        animate={{ opacity: 0, pathLength: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.3 }}
                    />
                ))}
            </AnimatePresence>
        </svg>
    );
}

// =============================================
// Blue Room Effect (Ope Ope no Mi) — One-shot trigger
// =============================================
export function RoomEffect({ trigger }: { trigger: boolean }) {
    return (
        <AnimatePresence>
            {trigger && (
                <motion.div
                    className="pointer-events-none fixed inset-0 z-10 flex items-center justify-center"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                >
                    <motion.div
                        className="rounded-full border-2 border-cyan-400"
                        style={{
                            boxShadow: '0 0 30px rgba(6, 182, 212, 0.4), inset 0 0 30px rgba(6, 182, 212, 0.1)',
                            background: 'radial-gradient(circle, rgba(6, 182, 212, 0.05) 0%, rgba(6, 182, 212, 0.02) 50%, transparent 70%)',
                        }}
                        initial={{ width: 0, height: 0, opacity: 0.8 }}
                        animate={{ width: '200vmax', height: '200vmax', opacity: 0 }}
                        transition={{ duration: 1.2, ease: 'easeOut' }}
                    />
                </motion.div>
            )}
        </AnimatePresence>
    );
}
