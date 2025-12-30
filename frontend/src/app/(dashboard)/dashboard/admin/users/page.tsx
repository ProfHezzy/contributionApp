'use client';

import React, { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Search, Filter, MoreHorizontal, ShieldCheck, ShieldAlert, UserCheck, UserX, Mail, Phone, Calendar, Loader2 } from "lucide-react";
import api from '@/lib/api';
import { cn } from "@/lib/utils";

interface UserData {
    id: string;
    email: string;
    phone?: string;
    role: string;
    isActive: boolean;
    emailVerified: boolean;
    createdAt: string;
    profile?: {
        firstName: string;
        lastName: string;
    };
}

export default function AdminUsersPage() {
    const [users, setUsers] = useState<UserData[]>([]);
    const [total, setTotal] = useState(0);
    const [isLoading, setIsLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [page, setPage] = useState(1);
    const [isUpdating, setIsUpdating] = useState<string | null>(null);

    const fetchUsers = async () => {
        setIsLoading(true);
        try {
            const response = await api.get('/admin/users', {
                params: { search, page, limit: 10 }
            });
            setUsers(response.data.users);
            setTotal(response.data.total);
        } catch (error) {
            console.error('Failed to fetch users', error);
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        const timer = setTimeout(() => {
            fetchUsers();
        }, 500);
        return () => clearTimeout(timer);
    }, [search, page]);

    const toggleUserStatus = async (userId: string, currentStatus: boolean) => {
        setIsUpdating(userId);
        try {
            await api.patch(`/admin/users/${userId}/status`, { isActive: !currentStatus });
            setUsers(users.map(u => u.id === userId ? { ...u, isActive: !currentStatus } : u));
        } catch (error) {
            console.error('Failed to update status', error);
        } finally {
            setIsUpdating(null);
        }
    };

    return (
        <div className="space-y-10 pb-10">
            {/* Header Area */}
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 px-2">
                <div className="space-y-2">
                    <div className="flex items-center gap-2 text-primary font-bold text-sm uppercase tracking-[0.2em]">
                        <ShieldCheck className="w-4 h-4" />
                        Entity Governance
                    </div>
                    <h2 className="text-4xl font-black tracking-tight text-foreground">Member Registry <span className="text-primary/50">.</span></h2>
                    <p className="text-muted-foreground font-medium text-lg">Manage platform identities, permissions, and security status.</p>
                </div>
                <div className="flex items-center gap-3">
                    <Button variant="outline" className="h-12 px-6 rounded-xl font-bold border-2 border-border/50 hover:bg-muted" onClick={fetchUsers}>
                        Refresh Pool
                    </Button>
                    <Button className="h-12 px-6 rounded-xl font-bold bg-primary shadow-lg shadow-primary/20">
                        Institutional Export
                    </Button>
                </div>
            </div>

            {/* Controls */}
            <div className="flex flex-col md:flex-row gap-4 px-2">
                <div className="relative flex-1 group">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground group-focus-within:text-primary transition-colors" />
                    <Input
                        placeholder="Search by name, email, or phone pod..."
                        value={search}
                        onChange={(e: React.ChangeEvent<HTMLInputElement>) => setSearch(e.target.value)}
                        className="h-14 pl-12 rounded-2xl bg-card border-border/50 focus:ring-2 focus:ring-primary/10 transition-all font-bold text-lg"
                    />
                </div>
                <Button variant="outline" className="h-14 px-8 rounded-2xl font-bold border-2 border-border/50 bg-card">
                    <Filter className="mr-2 h-4 w-4" /> Systematic Filters
                </Button>
            </div>

            {/* Users Table */}
            <Card className="rounded-[2.5rem] border-border/50 shadow-xl glass-card overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="border-b border-border/40 bg-muted/30">
                                <th className="p-6 text-[10px] font-black uppercase tracking-widest text-muted-foreground">Entity Identifier</th>
                                <th className="p-6 text-[10px] font-black uppercase tracking-widest text-muted-foreground">Access Role</th>
                                <th className="p-6 text-[10px] font-black uppercase tracking-widest text-muted-foreground">Status Core</th>
                                <th className="p-6 text-[10px] font-black uppercase tracking-widest text-muted-foreground">Registered</th>
                                <th className="p-6 text-[10px] font-black uppercase tracking-widest text-muted-foreground text-right">Orchestration</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-border/40">
                            {isLoading && users.length === 0 ? (
                                <tr>
                                    <td colSpan={5} className="p-20 text-center">
                                        <div className="flex flex-col items-center gap-4">
                                            <Loader2 className="h-10 w-10 animate-spin text-primary" />
                                            <p className="font-bold text-muted-foreground animate-pulse">Synchronizing directory data...</p>
                                        </div>
                                    </td>
                                </tr>
                            ) : users.length === 0 ? (
                                <tr>
                                    <td colSpan={5} className="p-20 text-center">
                                        <p className="font-black text-muted-foreground italic uppercase tracking-widest">No entities found in current scope.</p>
                                    </td>
                                </tr>
                            ) : (
                                users.map((u) => (
                                    <tr key={u.id} className="group hover:bg-muted/30 transition-all">
                                        <td className="p-6">
                                            <div className="flex items-center gap-4">
                                                <Avatar className="h-12 w-12 rounded-xl border-2 border-background shadow-md">
                                                    <AvatarImage src={`https://api.dicebear.com/7.x/initials/svg?seed=${u.profile?.firstName || u.email}`} />
                                                    <AvatarFallback className="rounded-xl bg-primary/10 text-primary font-extrabold">{u.profile?.firstName?.[0] || u.email[0].toUpperCase()}</AvatarFallback>
                                                </Avatar>
                                                <div>
                                                    <p className="font-black text-foreground group-hover:text-primary transition-colors">
                                                        {u.profile?.firstName ? `${u.profile.firstName} ${u.profile.lastName}` : (u.email.split('@')[0])}
                                                    </p>
                                                    <p className="text-xs font-bold text-muted-foreground italic opacity-70">{u.email}</p>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="p-6">
                                            <Badge variant="outline" className={cn(
                                                "rounded-lg px-3 py-1 font-black text-[10px] uppercase tracking-widest",
                                                u.role === 'admin' ? "bg-primary/10 text-primary border-primary/20" : "bg-muted text-muted-foreground"
                                            )}>
                                                {u.role}
                                            </Badge>
                                        </td>
                                        <td className="p-6">
                                            <div className="flex items-center gap-2">
                                                <div className={cn(
                                                    "w-2 h-2 rounded-full",
                                                    u.isActive ? "bg-success animate-pulse" : "bg-destructive"
                                                )} />
                                                <span className={cn(
                                                    "text-xs font-black uppercase tracking-widest",
                                                    u.isActive ? "text-success" : "text-destructive"
                                                )}>
                                                    {u.isActive ? "Operational" : "Terminated"}
                                                </span>
                                            </div>
                                        </td>
                                        <td className="p-6">
                                            <div className="flex items-center gap-2 text-muted-foreground font-bold text-xs uppercase tracking-tighter italic">
                                                <Calendar className="w-3 h-3 text-primary" />
                                                {new Date(u.createdAt).toLocaleDateString()}
                                            </div>
                                        </td>
                                        <td className="p-6 text-right">
                                            <div className="flex items-center justify-end gap-2">
                                                <Button
                                                    variant="ghost"
                                                    size="icon"
                                                    className={cn(
                                                        "rounded-xl h-10 w-10 transition-all",
                                                        u.isActive ? "hover:bg-destructive/10 hover:text-destructive" : "hover:bg-success/10 hover:text-success"
                                                    )}
                                                    onClick={() => toggleUserStatus(u.id, u.isActive)}
                                                    disabled={isUpdating === u.id}
                                                >
                                                    {isUpdating === u.id ? <Loader2 className="h-4 w-4 animate-spin" /> : (u.isActive ? <UserX className="h-4 w-4" /> : <UserCheck className="h-4 w-4" />)}
                                                </Button>
                                                <Button variant="ghost" size="icon" className="rounded-xl h-10 w-10 hover:bg-muted group-hover:text-primary transition-all">
                                                    <MoreHorizontal className="h-4 w-4" />
                                                </Button>
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </Card>

            {/* Pagination */}
            {total > 10 && (
                <div className="flex justify-center pt-6">
                    <div className="flex items-center gap-2 bg-muted/50 p-1.5 rounded-2xl border border-border/40">
                        {Array.from({ length: Math.ceil(total / 10) }).map((_, i) => (
                            <Button
                                key={i}
                                variant={page === i + 1 ? 'default' : 'ghost'}
                                className={cn(
                                    "w-10 h-10 rounded-xl font-black",
                                    page === i + 1 ? "bg-primary text-white shadow-lg shadow-primary/20" : "text-muted-foreground"
                                )}
                                onClick={() => setPage(i + 1)}
                            >
                                {i + 1}
                            </Button>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
}
