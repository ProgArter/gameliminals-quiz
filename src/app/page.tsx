'use client';

import dynamic from 'next/dynamic';

const GameClient = dynamic(() => import('@/components/GameClient'), {
  ssr: false,
  loading: () => (
    <div className="min-h-screen flex items-center justify-center" style={{ background: '#0a0e1a' }}>
      <div className="text-center">
        <div className="text-6xl mb-4" style={{ animation: 'spin 2s linear infinite' }}>⚓</div>
        <p className="text-xl" style={{ color: '#f5c518', fontFamily: 'Pirata One, cursive' }}>
          Loading the Grand Line...
        </p>
      </div>
    </div>
  ),
});

export default function HomePage() {
  return <GameClient />;
}
