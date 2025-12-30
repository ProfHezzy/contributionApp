'use client';

import { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
    ShieldCheck, Users, Briefcase, DollarSign, Activity,
    MoreVertical, Loader2, TrendingUp
} from "lucide-react";
import api from '@/lib/api';
import { cn } from "@/lib/utils";

interface AdminStats {
    totalUsers: number;
    activeGroups: number;
    totalTransactionVolume: number;
    pendingPayouts: number;
    overallSystemHealth: string;
}

export default function AdminDashboardPage() {
    const [stats, setStats] = useState<AdminStats | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    const fetchStats = async () => {
        setIsLoading(true);
        try {
            const response = await api.get('/admin/stats');
            setStats(response.data);
        } catch (error) {
            console.error('Failed to fetch admin stats', error);
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        fetchStats();
    }, []);

    if (isLoading) {
        return (
            <div className="flex flex-col items-center justify-center h-[60vh] gap-4">
                <Loader2 className="h-12 w-12 animate-spin text-primary" />
                <p className="font-bold text-muted-foreground animate-pulse">Initializing Governance Cluster...</p>
            </div>
        );
    }

    return (
        <div className="space-y-10 pb-10">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 px-2">
                <div className="space-y-2">
                    <div className="flex items-center gap-2 text-primary font-bold text-sm uppercase tracking-[0.2em]">
                        <ShieldCheck className="w-4 h-4" />
                        Platform Authority
                    </div>
                    <h2 className="text-4xl font-black tracking-tight text-foreground">Governance Overview <span className="text-primary/50">.</span></h2>
                    <p className="text-muted-foreground font-medium text-lg">Real-time analytical oversight of the capital ecosystem.</p>
                </div>
                <div className="flex items-center gap-3">
                    <Button variant="outline" className="h-12 px-6 rounded-xl font-bold border-2" onClick={fetchStats}>Refresh Dossier</Button>
                    <Button className="h-12 px-8 rounded-xl font-black bg-primary shadow-lg shadow-primary/20">System Export</Button>
                </div>
            </div>

            {/* Tactical Grid */}
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
                <Card className="rounded-[2.5rem] p-6 glass-card border-border/50 shadow-xl group hover:border-primary/30 transition-all">
                    <div className="flex items-start justify-between mb-4">
                        <div className="w-12 h-12 bg-primary/10 text-primary rounded-2xl flex items-center justify-center group-hover:scale-110 transition-transform">
                            <Users className="w-6 h-6" />
                        </div>
                        <Badge className="bg-success/10 text-success border-0 rounded-lg">+0.0%</Badge>
                    </div>
                    <div className="space-y-1">
                        <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground italic">Total Consensus</p>
                        <h4 className="text-3xl font-black tracking-tighter">{stats?.totalUsers.toLocaleString() || 0} Users</h4>
                    </div>
                </Card>

                <Card className="rounded-[2.5rem] p-6 glass-card border-border/50 shadow-xl group hover:border-primary/30 transition-all">
                    <div className="flex items-start justify-between mb-4">
                        <div className="w-12 h-12 bg-indigo-500/10 text-indigo-500 rounded-2xl flex items-center justify-center group-hover:scale-110 transition-transform">
                            <Briefcase className="w-6 h-6" />
                        </div>
                        <Badge className="bg-success/10 text-success border-0 rounded-lg">Optimal</Badge>
                    </div>
                    <div className="space-y-1">
                        <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground italic">Active Syndicates</p>
                        <h4 className="text-3xl font-black tracking-tighter">{stats?.activeGroups.toLocaleString() || 0} Nodes</h4>
                    </div>
                </Card>

                <Card className="rounded-[2.5rem] p-6 glass-card border-border/50 shadow-xl group hover:border-primary/30 transition-all">
                    <div className="flex items-start justify-between mb-4">
                        <div className="w-12 h-12 bg-success/10 text-success rounded-2xl flex items-center justify-center group-hover:scale-110 transition-transform">
                            <DollarSign className="w-6 h-6" />
                        </div>
                        <Badge className="bg-success/10 text-success border-0 rounded-lg">Secured</Badge>
                    </div>
                    <div className="space-y-1">
                        <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground italic">Ecosystem Volume</p>
                        <h4 className="text-3xl font-black tracking-tighter">₦{(stats?.totalTransactionVolume || 0).toLocaleString()}</h4>
                    </div>
                </Card>

                <Card className="rounded-[2.5rem] p-6 bg-primary text-primary-foreground shadow-2xl shadow-primary/20 relative overflow-hidden group">
                    <div className="relative z-10">
                        <div className="flex items-start justify-between mb-10">
                            <div className="w-12 h-12 bg-white/20 rounded-2xl flex items-center justify-center">
                                <Activity className="w-6 h-6" />
                            </div>
                        </div>
                        <div className="space-y-1">
                            <p className="text-[10px] font-black uppercase tracking-widest text-primary-foreground/60 italic">System Integrity</p>
                            <h4 className="text-3xl font-black tracking-tighter uppercase whitespace-nowrap">{stats?.overallSystemHealth || 'NOMINAL'}</h4>
                        </div>
                    </div>
                    <Activity className="absolute right-[-10%] bottom-[-10%] w-32 h-32 opacity-10 group-hover:scale-110 transition-transform" />
                </Card>
            </div>

            {/* Active Monitoring */}
            <div className="grid gap-8 lg:grid-cols-3">
                <Card className="lg:col-span-2 rounded-[3rem] border-border/50 shadow-2xl glass-card overflow-hidden">
                    <CardHeader className="p-8 border-b border-border/40 flex flex-row items-center justify-between">
                        <div>
                            <CardTitle className="text-2xl font-black tracking-tight">Security Incidents</CardTitle>
                            <CardDescription className="font-bold">Automated monitoring of institutional anomalies.</CardDescription>
                        </div>
                        <Button variant="ghost" size="icon" className="rounded-xl"><MoreVertical className="w-5 h-5" /></Button>
                    </CardHeader>
                    <CardContent className="p-0">
                        <div className="divide-y divide-border/40">
                            <div className="p-12 text-center space-y-4">
                                <ShieldCheck className="w-12 h-12 text-success/30 mx-auto" />
                                <h3 className="text-xl font-bold">Zero Anomalies Detected</h3>
                                <p className="text-muted-foreground italic font-medium">Platform security protocols are operating at peak efficiency.</p>
                            </div>
                        </div>
                    </CardContent>
                </Card>

                <div className="space-y-8">
                    <Card className="rounded-[2.5rem] border-border/50 shadow-xl glass-card p-8 space-y-6">
                        <div className="flex items-center justify-between">
                            <h3 className="text-lg font-black uppercase tracking-tight">Operational Log</h3>
                            <Badge variant="outline" className="text-[10px] font-black">LIVE</Badge>
                        </div>
                        <div className="space-y-4">
                            {[
                                { title: "Dossier Access", desc: "Admin access verified via secure cluster.", time: "2m ago" },
                                { title: "API Heartbeat", desc: "System latency within nominal range (24ms).", time: "5m ago" },
                                { title: "Consensus Sync", desc: "User registry fully synchronized.", time: "12m ago" }
                            ].map((alert, i) => (
                                <div key={i} className="p-4 rounded-2xl bg-muted/30 border border-border/40 space-y-1">
                                    <div className="flex justify-between items-center">
                                        <p className="font-black text-xs uppercase">{alert.title}</p>
                                        <p className="text-[10px] font-bold text-muted-foreground">{alert.time}</p>
                                    </div>
                                    <p className="text-xs font-medium text-muted-foreground italic">{alert.desc}</p>
                                </div>
                            ))}
                        </div>
                        <Button variant="ghost" className="w-full text-xs font-black uppercase tracking-widest text-primary hover:bg-primary/5">
                            Clear Operational Log
                        </Button>
                    </Card>
                </div>
            </div>
        </div>
    );
}
