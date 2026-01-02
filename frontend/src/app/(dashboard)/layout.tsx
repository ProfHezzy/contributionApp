'use client';

import { useState } from 'react';
import { Sidebar } from '@/components/dashboard/sidebar';
import { DashboardHeader } from '@/components/dashboard/header';
import { SupportHub } from '@/components/dashboard/support-hub';
import { DashboardGuard } from '@/components/dashboard/dashboard-guard';

export default function DashboardLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);

    return (
        <DashboardGuard>
            <div className="min-h-screen bg-background flex overflow-hidden">
                {/* Sidebar for Desktop */}
                <Sidebar className="hidden lg:flex w-72 h-screen sticky top-0" />

                {/* Main Content Area */}
                <div className="flex-1 flex flex-col min-w-0 relative">
                    <DashboardHeader onMenuClick={() => setIsSidebarOpen(true)} />

                    {/* Mobile Sidebar Overlay */}
                    {isSidebarOpen && (
                        <div
                            className="fixed inset-0 z-[100] bg-black/60 backdrop-blur-sm lg:hidden transition-all duration-300"
                            onClick={() => setIsSidebarOpen(false)}
                        >
                            <div
                                className="absolute inset-y-0 left-0 w-72 bg-card shadow-2xl h-full transform transition-transform duration-300"
                                onClick={(e: React.MouseEvent) => e.stopPropagation()}
                            >
                                <Sidebar onClose={() => setIsSidebarOpen(false)} isMobile />
                            </div>
                        </div>
                    )}

                    <main className="flex-1 overflow-y-auto px-4 py-8 md:px-8 lg:px-10 max-w-[1600px] mx-auto w-full">
                        <div className="animate-in fade-in slide-in-from-bottom-2 duration-500">
                            {children}
                        </div>
                    </main>

                    {/* Global Support Hub */}
                    <SupportHub />
                </div>
            </div>
        </DashboardGuard>
    );
}
