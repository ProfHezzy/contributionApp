'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { LayoutDashboard, Wallet, PiggyBank, Users, LogOut, Settings, Shield, TrendingUp, User } from 'lucide-react';
import { useAuthStore } from '@/store/auth.store';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { ScrollArea } from "@/components/ui/scroll-area";

const sidebarItems = [
    { icon: LayoutDashboard, label: "Overview", href: "/dashboard" },
    { icon: Wallet, label: "Wallets", href: "/dashboard/wallets" },
    { icon: PiggyBank, label: "Contributions", href: "/dashboard/contributions" },
    { icon: Users, label: "Groups", href: "/dashboard/groups" },
    { icon: Settings, label: "Settings", href: "/dashboard/settings" },
];

interface SidebarProps extends React.HTMLAttributes<HTMLDivElement> {
    onClose?: () => void;
    isMobile?: boolean;
}

export function Sidebar({ className, onClose, isMobile }: SidebarProps) {
    const pathname = usePathname();
    const router = useRouter();
    const logout = useAuthStore((state) => state.logout);
    const user = useAuthStore((state) => state.user);

    const handleLogout = () => {
        logout();
        router.push("/login");
    };

    return (
        <div className={cn("flex flex-col h-full bg-card border-r border-border/50", className)}>
            <div className="h-20 px-8 flex items-center border-b border-border/40">
                <Link href="/dashboard" className="flex items-center gap-3 font-extrabold text-2xl tracking-tighter group">
                    <div className="w-10 h-10 bg-primary rounded-xl flex items-center justify-center transition-transform group-hover:scale-105">
                        <TrendingUp className="text-primary-foreground h-6 w-6" />
                    </div>
                    <span className="bg-clip-text text-transparent bg-gradient-to-br from-foreground to-foreground/70">ContribApp</span>
                </Link>
            </div>

            <ScrollArea className="flex-1 px-4 py-8">
                <div className="space-y-6">
                    <div className="px-4">
                        <h3 className="text-[10px] font-extrabold uppercase tracking-[0.2em] text-muted-foreground mb-4">Core Navigation</h3>
                        <nav className="space-y-1.5">
                            {sidebarItems.slice(0, 4).map((item) => {
                                const isActive = pathname === item.href;
                                return (
                                    <Link
                                        key={item.href}
                                        href={item.href}
                                        onClick={onClose}
                                        className={cn(
                                            "flex items-center gap-3 px-4 py-3 rounded-2xl text-sm font-bold transition-all duration-200 group relative",
                                            isActive
                                                ? "bg-primary text-primary-foreground shadow-lg shadow-primary/20"
                                                : "text-muted-foreground hover:bg-muted hover:text-foreground"
                                        )}
                                    >
                                        <item.icon className={cn("h-5 w-5 transition-transform group-hover:scale-110", isActive ? "text-primary-foreground" : "text-muted-foreground")} />
                                        {item.label}
                                        {isActive && <div className="absolute right-3 w-1.5 h-1.5 bg-primary-foreground rounded-full animate-pulse" />}
                                    </Link>
                                );
                            })}
                        </nav>
                    </div>

                    <div className="px-4 pt-4 border-t border-border/40">
                        <h3 className="text-[10px] font-extrabold uppercase tracking-[0.2em] text-muted-foreground mb-4">Preference</h3>
                        <nav className="space-y-1.5">
                            {sidebarItems.slice(4).map((item) => {
                                const isActive = pathname === item.href;
                                return (
                                    <Link
                                        key={item.href}
                                        href={item.href}
                                        onClick={onClose}
                                        className={cn(
                                            "flex items-center gap-3 px-4 py-3 rounded-2xl text-sm font-bold transition-all duration-200 group",
                                            isActive
                                                ? "bg-primary text-primary-foreground shadow-lg shadow-primary/20"
                                                : "text-muted-foreground hover:bg-muted hover:text-foreground"
                                        )}
                                    >
                                        <item.icon className={cn("h-5 w-5 transition-transform group-hover:scale-110", isActive ? "text-primary-foreground" : "text-muted-foreground")} />
                                        {item.label}
                                    </Link>
                                );
                            })}
                        </nav>
                    </div>

                    {(user?.role === 'admin' || user?.role === 'super_admin') && (
                        <div className="px-4 pt-4 border-t border-border/40">
                            <h3 className="text-[10px] font-extrabold uppercase tracking-[0.2em] text-muted-foreground mb-4">Administrative</h3>
                            <nav className="space-y-1.5">
                                <Link
                                    href="/dashboard/admin"
                                    onClick={onClose}
                                    className={cn(
                                        "flex items-center gap-3 px-4 py-3 rounded-2xl text-sm font-bold transition-all duration-200 group",
                                        pathname === "/dashboard/admin"
                                            ? "bg-indigo-600 text-white shadow-lg shadow-indigo-200"
                                            : "text-muted-foreground hover:bg-muted hover:text-foreground"
                                    )}
                                >
                                    <Shield className="h-5 w-5 transition-transform group-hover:scale-110" />
                                    System Overview
                                </Link>
                                <Link
                                    href="/dashboard/admin/users"
                                    onClick={onClose}
                                    className={cn(
                                        "flex items-center gap-3 px-4 py-3 rounded-2xl text-sm font-bold transition-all duration-200 group",
                                        pathname === "/dashboard/admin/users"
                                            ? "bg-indigo-600 text-white shadow-lg shadow-indigo-200"
                                            : "text-muted-foreground hover:bg-muted hover:text-foreground"
                                    )}
                                >
                                    <Users className="h-5 w-5 transition-transform group-hover:scale-110" />
                                    Entity Management
                                </Link>
                            </nav>
                        </div>
                    )}
                </div>
            </ScrollArea>

            <div className="p-6 border-t border-border/40 bg-muted/30">
                <div className="space-y-4 mb-6">
                    <div className="flex items-center gap-3 p-3 bg-card rounded-[1.25rem] border border-border/50 shadow-sm relative group">
                        <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary font-black shrink-0 shadow-inner">
                            {user?.firstName?.[0] || "U"}
                        </div>
                        <div className="flex-1 overflow-hidden text-left">
                            <p className="text-sm font-extrabold truncate text-foreground">{user?.firstName} {user?.lastName}</p>
                            <p className="text-[10px] font-bold text-muted-foreground truncate uppercase tracking-tighter opacity-70">Enterprise Member</p>
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                        <Link
                            href="/dashboard/settings"
                            onClick={onClose}
                            className="flex items-center justify-center gap-2 py-2.5 rounded-xl bg-muted/50 border border-border/40 text-[10px] font-black uppercase tracking-widest text-muted-foreground hover:bg-primary/10 hover:text-primary transition-all"
                        >
                            <User className="w-3 h-3" />
                            Profile
                        </Link>
                        <Link
                            href="/dashboard/settings"
                            onClick={onClose}
                            className="flex items-center justify-center gap-2 py-2.5 rounded-xl bg-muted/50 border border-border/40 text-[10px] font-black uppercase tracking-widest text-muted-foreground hover:bg-primary/10 hover:text-primary transition-all"
                        >
                            <Settings className="w-3 h-3" />
                            Settings
                        </Link>
                    </div>
                </div>
                <Button
                    variant="ghost"
                    className="w-full h-12 justify-center text-destructive font-bold rounded-xl hover:bg-destructive/10 hover:text-destructive transition-all"
                    onClick={handleLogout}
                >
                    <LogOut className="h-5 w-5 mr-3" />
                    Secure Logout
                </Button>
            </div>
        </div>
    );
}
