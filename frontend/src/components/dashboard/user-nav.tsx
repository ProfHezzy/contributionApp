'use client';

import { useAuthStore } from '@/store/auth.store';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuGroup,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { useRouter } from 'next/navigation';
import { LogOut, User, Settings, CreditCard } from 'lucide-react';

import api, { BACKEND_URL } from '@/lib/api';

export function UserNav() {
    const user = useAuthStore((state) => state.user);
    const logout = useAuthStore((state) => state.logout);
    const router = useRouter();

    // Get initials or first letter for fallback
    const firstName = user?.profile?.firstName || user?.firstName || '';
    const lastName = user?.profile?.lastName || user?.lastName || '';
    const initials = (firstName.charAt(0) + lastName.charAt(0)).toUpperCase() || user?.email?.charAt(0).toUpperCase() || 'U';
    const fullName = `${firstName} ${lastName}`.trim() || user?.email || 'User';

    const handleLogout = () => {
        logout();
        router.push('/login');
    };

    return (
        <DropdownMenu>
            <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="relative h-12 flex items-center gap-3 px-2 rounded-2xl hover:bg-primary/5 transition-all group">
                    <div className="flex flex-col items-end hidden md:flex">
                        <span className="text-sm font-black text-foreground group-hover:text-primary transition-colors">{fullName}</span>
                        <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest leading-none">{user?.role || 'Member'}</span>
                    </div>
                    <Avatar className="h-10 w-10 border-2 border-border/50 group-hover:border-primary/30 transition-all shadow-lg overflow-hidden">
                        {user?.profile?.avatarUrl ? (
                            <AvatarImage
                                src={`${BACKEND_URL}${user.profile.avatarUrl}?t=${Date.now()}`}
                                alt={fullName}
                                className="object-cover"
                            />
                        ) : null}
                        <AvatarFallback className="bg-primary/10 text-primary font-black">{initials}</AvatarFallback>
                    </Avatar>
                </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent className="w-64 rounded-[1.5rem] p-2 border-border/50 shadow-2xl glass-card" align="end" forceMount>
                <DropdownMenuLabel className="font-normal px-2 py-3">
                    <div className="flex flex-col space-y-1">
                        <p className="text-sm font-black leading-none">{fullName}</p>
                        <p className="text-xs font-medium leading-none text-muted-foreground italic">
                            {user?.email}
                        </p>
                    </div>
                </DropdownMenuLabel>
                <DropdownMenuSeparator className="bg-border/40" />
                <DropdownMenuGroup className="p-1">
                    <DropdownMenuItem className="rounded-xl font-bold focus:bg-primary/10 focus:text-primary py-2.5 cursor-pointer">
                        <User className="mr-3 h-4 w-4" />
                        <span>Profile & Security</span>
                    </DropdownMenuItem>
                    <DropdownMenuItem className="rounded-xl font-bold focus:bg-primary/10 focus:text-primary py-2.5 cursor-pointer">
                        <CreditCard className="mr-3 h-4 w-4" />
                        <span>Bills & Subscription</span>
                    </DropdownMenuItem>
                    <DropdownMenuItem className="rounded-xl font-bold focus:bg-primary/10 focus:text-primary py-2.5 cursor-pointer">
                        <Settings className="mr-3 h-4 w-4" />
                        <span>Settings</span>
                    </DropdownMenuItem>
                </DropdownMenuGroup>
                <DropdownMenuSeparator className="bg-border/40" />
                <DropdownMenuItem onClick={handleLogout} className="rounded-xl font-bold text-destructive focus:bg-destructive/10 focus:text-destructive py-2.5 cursor-pointer">
                    <LogOut className="mr-3 h-4 w-4" />
                    <span>Secure Sign Out</span>
                </DropdownMenuItem>
            </DropdownMenuContent>
        </DropdownMenu>
    );
}
