'use client';

import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Bell, PiggyBank, ShieldCheck, TrendingUp, Filter, CheckCircle2, MoreVertical, Search, Mail, Clock } from "lucide-react";
import { cn } from "@/lib/utils";

const notifications = [
    {
        id: 1,
        title: "Syndicate Payout Initialized",
        desc: "Your share of the 'Growth Reserve' payout is being processed.",
        time: "2h ago",
        type: "payout",
        read: false,
        icon: TrendingUp,
        color: "bg-success/10 text-success"
    },
    {
        id: 2,
        title: "New Syndicate Invite",
        desc: "You have been invited to join 'Tech Real Estate Entry' by John Doe.",
        time: "5h ago",
        type: "invite",
        read: false,
        icon: PiggyBank,
        color: "bg-primary/10 text-primary"
    },
    {
        id: 3,
        title: "Security Logic Update",
        desc: "New encryption layer added to your audit trail for enhanced privacy.",
        time: "1d ago",
        type: "security",
        read: true,
        icon: ShieldCheck,
        color: "bg-info/10 text-info"
    },
    {
        id: 4,
        title: "Weekly Financial Summary",
        desc: "Your portfolio grew by 12.4% this week. View specialized report.",
        time: "2d ago",
        type: "report",
        read: true,
        icon: Search,
        color: "bg-warning/10 text-warning"
    }
];

export default function NotificationsPage() {
    const [filter, setFilter] = useState('all');

    return (
        <div className="space-y-10 pb-10">
            {/* Header Area */}
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 px-2">
                <div className="space-y-2">
                    <div className="flex items-center gap-2 text-primary font-bold text-sm uppercase tracking-[0.2em]">
                        <Bell className="w-4 h-4" />
                        Intelligence Center
                    </div>
                    <h2 className="text-4xl font-black tracking-tight text-foreground">Alert Hub <span className="text-primary/50">.</span></h2>
                    <p className="text-muted-foreground font-medium text-lg">Centralized audit events and institutional notifications.</p>
                </div>
                <div className="flex items-center gap-3">
                    <Button variant="outline" className="h-12 px-6 rounded-xl font-bold border-2">
                        Mark all as read
                    </Button>
                    <Button variant="ghost" size="icon" className="h-12 w-12 rounded-xl bg-card border border-border/50 hover:bg-muted">
                        <Filter className="h-5 w-5" />
                    </Button>
                </div>
            </div>

            {/* Quick Stats */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {[
                    { label: "Unread Alerts", value: "2", color: "text-primary" },
                    { label: "Security Events", value: "14", color: "text-info" },
                    { label: "Growth Signals", value: "5", color: "text-success" },
                ].map((stat, i) => (
                    <Card key={i} className="rounded-[2.5rem] border-border/50 shadow-xl glass-card p-6 flex items-center justify-between group cursor-default hover:bg-card transition-all">
                        <p className="font-black uppercase tracking-[0.2em] text-[10px] text-muted-foreground">{stat.label}</p>
                        <h4 className={cn("text-3xl font-black transition-transform group-hover:scale-110", stat.color)}>{stat.value}</h4>
                    </Card>
                ))}
            </div>

            {/* Notifications List */}
            <div className="space-y-6">
                <div className="flex items-center gap-4 px-2">
                    <h3 className="text-xl font-black uppercase tracking-tight text-foreground whitespace-nowrap">Event Ledger</h3>
                    <div className="h-[1px] w-full bg-border/40" />
                </div>

                <div className="grid gap-4">
                    {notifications.map((notif) => (
                        <Card key={notif.id} className={cn(
                            "rounded-[2rem] border-border/50 shadow-xl transition-all group overflow-hidden relative",
                            notif.read ? "glass-card opacity-70 grayscale-[0.3]" : "bg-card border-l-4 border-l-primary shadow-primary/5 scale-[1.01]"
                        )}>
                            <CardContent className="p-0 flex flex-col md:flex-row md:items-center">
                                <div className="p-6 md:p-8 flex items-center gap-6 flex-1">
                                    <div className={cn("w-16 h-16 rounded-2xl flex items-center justify-center shrink-0 shadow-inner group-hover:scale-110 transition-transform", notif.color)}>
                                        <notif.icon className="w-8 h-8" />
                                    </div>
                                    <div className="space-y-1">
                                        <div className="flex items-center gap-3">
                                            <h4 className="text-xl font-black text-foreground tracking-tight">{notif.title}</h4>
                                            {!notif.read && <div className="w-2 h-2 bg-primary rounded-full animate-pulse" />}
                                        </div>
                                        <p className="text-muted-foreground font-medium text-sm md:text-base leading-relaxed max-w-2xl">{notif.desc}</p>
                                    </div>
                                </div>
                                <div className="p-6 md:p-8 bg-muted/30 border-t md:border-t-0 md:border-l border-border/40 flex items-center justify-between md:justify-end gap-10 md:w-64">
                                    <div className="text-right">
                                        <div className="flex items-center gap-2 text-muted-foreground font-bold text-xs uppercase tracking-widest leading-none mb-1">
                                            <Clock className="w-3 h-3" /> {notif.time}
                                        </div>
                                        <p className="text-[10px] font-black text-primary uppercase tracking-[0.2em]">{notif.type}</p>
                                    </div>
                                    <Button variant="ghost" size="icon" className="rounded-xl hover:bg-muted group-hover:text-primary transition-colors">
                                        <MoreVertical className="w-5 h-5" />
                                    </Button>
                                </div>
                            </CardContent>
                            <div className="absolute right-0 bottom-0 w-32 h-32 opacity-[0.03] pointer-events-none group-hover:opacity-[0.05] transition-opacity">
                                <notif.icon className="w-full h-full rotate-12" />
                            </div>
                        </Card>
                    ))}
                </div>

                <div className="pt-10 flex flex-col items-center gap-6 justify-center">
                    <div className="w-16 h-[2px] bg-border/40 rounded-full" />
                    <Button variant="ghost" className="font-black text-muted-foreground uppercase tracking-[0.2em] text-xs hover:text-primary transition-colors">
                        Synchronize Ledger <Clock className="w-4 h-4 ml-2" />
                    </Button>
                </div>
            </div>
        </div>
    );
}
