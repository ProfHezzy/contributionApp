'use client';

import { useState } from 'react';
import { Sidebar } from '@/components/dashboard/sidebar';
import { DashboardHeader } from '@/components/dashboard/header';

export default function DashboardLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);

    return (
        <div className="min-h-screen bg-gray-50 flex">
            {/* Sidebar for Desktop */}
            <Sidebar className="hidden md:flex w-64 h-screen sticky top-0" />

            {/* Main Content */}
            <div className="flex-1 flex flex-col min-w-0">
                <DashboardHeader onMenuClick={() => setIsSidebarOpen(true)} />

                {/* Mobile Sidebar Overlay */}
                {isSidebarOpen && (
                    <div
                        className="fixed inset-0 z-50 bg-black/50 md:hidden"
                        onClick={() => setIsSidebarOpen(false)}
                    >
                        <div
                            className="absolute inset-y-0 left-0 w-64 bg-white shadow-xl h-full"
                            onClick={(e) => e.stopPropagation()}
                        >
                            <Sidebar onClose={() => setIsSidebarOpen(false)} />
                        </div>
                    </div>
                )}

                <main className="flex-1 p-4 md:p-6 overflow-y-auto">
                    {children}
                </main>
            </div>
        </div>
    );
}
