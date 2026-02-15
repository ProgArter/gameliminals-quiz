'use client';

import dynamic from 'next/dynamic';

const AdminDashboard = dynamic(() => import('@/components/AdminDashboard'), {
    ssr: false,
    loading: () => (
        <div className="min-h-screen flex items-center justify-center" style={{ background: '#111' }}>
            <div className="text-center">
                <div className="text-4xl mb-4" style={{ animation: 'spin 2s linear infinite' }}>⚓</div>
                <p style={{ color: '#888' }}>Loading Captain&apos;s Quarters...</p>
            </div>
        </div>
    ),
});

export default function AdminPage() {
    return <AdminDashboard />;
}
