import { Menu, Bell, Search, TrendingUp } from 'lucide-react';
import { Button } from '@/components/ui/button';
import Link from 'next/link';

interface DashboardHeaderProps {
    onMenuClick: () => void;
}

export function DashboardHeader({ onMenuClick }: DashboardHeaderProps) {
    return (
        <header className="h-20 lg:h-24 px-4 md:px-8 bg-background/80 backdrop-blur-xl border-b border-border/40 flex items-center justify-between sticky top-0 z-40 w-full transition-all">
            <div className="flex items-center gap-4 lg:hidden">
                <Button variant="ghost" size="icon" onClick={onMenuClick} className="rounded-xl hover:bg-primary/10 hover:text-primary transition-colors">
                    <Menu className="h-6 w-6" />
                </Button>
                <Link href="/dashboard" className="flex items-center gap-2 font-extrabold text-xl tracking-tighter">
                    <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
                        <TrendingUp className="text-primary-foreground h-5 w-5" />
                    </div>
                    <span>ContribApp</span>
                </Link>
            </div>

            <div className="hidden lg:flex flex-1 max-w-xl relative group">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground group-focus-within:text-primary transition-colors" />
                <input
                    type="text"
                    placeholder="Search your financial assets, circles..."
                    className="w-full h-12 pl-12 pr-4 bg-muted/50 border border-border/40 rounded-2xl text-sm font-medium focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary/30 transition-all"
                />
            </div>

            <div className="flex items-center gap-3 md:gap-4">
                <Link href="/dashboard/notifications">
                    <Button variant="ghost" size="icon" title="View Alert Hub" className="relative h-12 w-12 rounded-2xl bg-card border border-border/50 hover:bg-muted transition-all group overflow-hidden">
                        <Bell className="h-5 w-5 text-muted-foreground group-hover:text-primary transition-colors group-hover:rotate-12" />
                        <span className="absolute top-3 right-3 w-2 h-2 bg-destructive rounded-full border-2 border-background animate-pulse" />
                        <div className="absolute inset-0 bg-primary/5 opacity-0 group-hover:opacity-100 transition-opacity" />
                    </Button>
                </Link>
                <div className="hidden sm:block h-8 w-[1px] bg-border/40 mx-2" />
                <div className="hidden sm:flex flex-col items-end">
                    <span className="text-xs font-bold text-muted-foreground uppercase tracking-widest leading-none mb-1">Status</span>
                    <div className="flex items-center gap-1.5">
                        <div className="w-2 h-2 bg-success rounded-full animate-pulse" />
                        <span className="text-sm font-black text-foreground">Secure</span>
                    </div>
                </div>
            </div>
        </header>
    );
}
