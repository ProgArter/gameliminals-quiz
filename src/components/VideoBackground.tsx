'use client';

import { useEffect, useRef, useState, useMemo } from 'react';
import { motion } from 'framer-motion';

// Floating particles (bubbles, sparkles) for sea background
function FloatingParticles() {
    const particles = useMemo(() =>
        Array.from({ length: 30 }, (_, i) => ({
            id: i,
            x: Math.random() * 100,
            size: 2 + Math.random() * 4,
            delay: Math.random() * 8,
            duration: 8 + Math.random() * 12,
            opacity: 0.1 + Math.random() * 0.3,
        })), []);

    return (
        <div className="absolute inset-0 overflow-hidden pointer-events-none z-[1]">
            {particles.map((p) => (
                <motion.div
                    key={p.id}
                    className="absolute rounded-full"
                    style={{
                        left: `${p.x}%`,
                        bottom: '-5%',
                        width: p.size,
                        height: p.size,
                        background: `radial-gradient(circle, rgba(245, 197, 24, ${p.opacity}), rgba(6, 182, 212, ${p.opacity * 0.5}))`,
                        boxShadow: `0 0 ${p.size * 2}px rgba(245, 197, 24, ${p.opacity * 0.5})`,
                    }}
                    animate={{
                        y: [0, -window.innerHeight * 1.2],
                        x: [0, Math.sin(p.id) * 60],
                        opacity: [0, p.opacity, p.opacity, 0],
                    }}
                    transition={{
                        duration: p.duration,
                        repeat: Infinity,
                        delay: p.delay,
                        ease: 'linear',
                    }}
                />
            ))}
        </div>
    );
}

export default function VideoBackground() {
    const videoRef = useRef<HTMLVideoElement>(null);
    const [videoLoaded, setVideoLoaded] = useState(false);
    const [videoError, setVideoError] = useState(false);

    useEffect(() => {
        if (videoRef.current) {
            videoRef.current.playbackRate = 0.75;
        }
    }, [videoLoaded]);

    return (
        <>
            {/* Video Layer */}
            {!videoError && (
                <div className="fixed inset-0 z-0 overflow-hidden">
                    <video
                        ref={videoRef}
                        autoPlay
                        muted
                        loop
                        playsInline
                        preload="auto"
                        className="absolute min-w-full min-h-full object-cover"
                        style={{
                            filter: 'brightness(0.45) saturate(1.4) contrast(1.1)',
                            opacity: videoLoaded ? 1 : 0,
                            transition: 'opacity 1.5s ease-in',
                        }}
                        onLoadedData={() => setVideoLoaded(true)}
                        onError={() => setVideoError(true)}
                    >
                        {/* User can place their own video at public/bg.mp4 */}
                        <source src="/bg.mp4" type="video/mp4" />
                    </video>
                </div>
            )}

            {/* Overlay gradient — always present */}
            <div
                className="fixed inset-0 z-0 pointer-events-none"
                style={{
                    background: `
            radial-gradient(ellipse at 30% 20%, rgba(124, 58, 237, 0.1) 0%, transparent 50%),
            radial-gradient(ellipse at 70% 80%, rgba(6, 182, 212, 0.08) 0%, transparent 50%),
            radial-gradient(ellipse at 50% 50%, rgba(245, 197, 24, 0.03) 0%, transparent 50%),
            linear-gradient(180deg, rgba(10,14,26,0.6) 0%, rgba(15,23,41,0.65) 50%, rgba(10,14,26,0.75) 100%)
          `,
                }}
            />

            {/* Animated vignette edges */}
            <div
                className="fixed inset-0 z-0 pointer-events-none"
                style={{
                    boxShadow: 'inset 0 0 150px 50px rgba(0,0,0,0.6)',
                }}
            />

            {/* Floating particles */}
            <FloatingParticles />
        </>
    );
}
