'use client';

import { Menu } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface DashboardHeaderProps {
    onMenuClick: () => void;
}

export function DashboardHeader({ onMenuClick }: DashboardHeaderProps) {
    return (
        <header className="md:hidden bg-white border-b p-4 flex items-center justify-between sticky top-0 z-10">
            <h1 className="text-lg font-bold text-primary">ContribApp</h1>
            <Button variant="ghost" size="icon" onClick={onMenuClick}>
                <Menu className="h-5 w-5" />
            </Button>
        </header>
    );
}
