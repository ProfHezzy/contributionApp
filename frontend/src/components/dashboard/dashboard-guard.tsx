'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/store/auth.store';
import { Loader2 } from 'lucide-react';

export function DashboardGuard({ children }: { children: React.ReactNode }) {
    const router = useRouter();
    const { hydrated, isAuthenticated } = useAuthStore();
    const [shouldRender, setShouldRender] = useState(false);

    useEffect(() => {
        if (hydrated) {
            if (!isAuthenticated) {
                console.log('[DashboardGuard] Not authenticated, redirecting to login');
                router.push('/login');
            } else {
                setShouldRender(true);
            }
        }
    }, [hydrated, isAuthenticated, router]);

    if (!hydrated || !shouldRender) {
        return (
            <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4">
                <Loader2 className="h-12 w-12 animate-spin text-primary" />
                <p className="font-bold text-muted-foreground animate-pulse leading-none">
                    Securing session protocols<span className="text-primary">...</span>
                </p>
            </div>
        );
    }

    return <>{children}</>;
}
