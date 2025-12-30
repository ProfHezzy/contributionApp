'use client';

import { useEffect, useState } from 'react';
import { Plus, PiggyBank, Calendar, ShieldCheck, Target, TrendingUp, ChevronRight, Activity, Clock, ArrowUpRight, Loader2, Sparkles } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { cn } from "@/lib/utils"
import api from '@/lib/api';
import { useAuthStore } from '@/store/auth.store';
import { PayContributionDialog } from '@/components/dashboard/pay-contribution-dialog';
import { CreateGroupDialog } from '@/components/dashboard/create-group-dialog';
import { Badge } from '@/components/ui/badge';

interface Contribution {
    id: string;
    frequency: string;
    amount: number;
    currency: string;
    startDate: string;
    endDate: string | null;
    status: string;
    autoDebit: boolean;
    nextPaymentDate: string;
    totalPaid: number;
    groupId: string | null;
}

export default function ContributionsPage() {
    const [contributions, setContributions] = useState<Contribution[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isProcessing, setIsProcessing] = useState<string | null>(null);

    const fetchContributions = async () => {
        setIsLoading(true);
        try {
            const response = await api.get('/contributions');
            setContributions(response.data.contributions);
        } catch (error) {
            console.error('Failed to fetch contributions', error);
        } finally {
            setIsLoading(false);
        }
    };

    const hydrated = useAuthStore(state => state.hydrated);

    useEffect(() => {
        if (hydrated) {
            fetchContributions();
        }
    }, [hydrated]);

    const toggleAutoDebit = async (id: string, currentStatus: boolean) => {
        setIsProcessing(id);
        try {
            await api.put(`/contributions/${id}`, { autoDebit: !currentStatus });
            setContributions(contributions.map(c =>
                c.id === id ? { ...c, autoDebit: !currentStatus } : c
            ));
        } catch (error) {
            console.error('Failed to toggle auto-debit', error);
        } finally {
            setIsProcessing(null);
        }
    };

    const totalAllocated = contributions.reduce((sum, c) => sum + Number(c.amount), 0);
    const activePlans = contributions.filter(c => c.status === 'active').length;

    return (
        <div className="space-y-10 pb-10">
            {/* Header Area */}
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
                <div className="space-y-2">
                    <div className="flex items-center gap-2 text-primary font-bold text-sm uppercase tracking-[0.2em]">
                        <Target className="w-4 h-4" />
                        Objective Tracking
                    </div>
                    <h2 className="text-4xl font-black tracking-tight text-foreground">Contributions <span className="text-primary/50">.</span></h2>
                    <p className="text-muted-foreground font-medium text-lg">Automate your path to financial sovereignty.</p>
                </div>

                <CreateGroupDialog onSuccess={fetchContributions} />
            </div>

            {/* Stats Summary Area */}
            <div className="grid gap-6 md:grid-cols-4">
                <Card className="rounded-[2.5rem] p-6 glass-card border-border/50 shadow-xl flex flex-col justify-between group cursor-default hover:bg-card transition-colors">
                    <div className="w-10 h-10 bg-success/10 text-success rounded-xl flex items-center justify-center mb-4 transition-transform group-hover:rotate-12">
                        <Activity className="w-5 h-5" />
                    </div>
                    <div>
                        <p className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground mb-1">Total Cycle Volume</p>
                        <h4 className="text-2xl font-black">₦{totalAllocated.toLocaleString()}</h4>
                    </div>
                </Card>
                <Card className="rounded-[2.5rem] p-6 glass-card border-border/50 shadow-xl flex flex-col justify-between group cursor-default hover:bg-card transition-colors">
                    <div className="w-10 h-10 bg-info/10 text-info rounded-xl flex items-center justify-center mb-4 transition-transform group-hover:rotate-12">
                        <TrendingUp className="w-5 h-5" />
                    </div>
                    <div>
                        <p className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground mb-1">Active Objectives</p>
                        <h4 className="text-2xl font-black">{activePlans}</h4>
                    </div>
                </Card>
                <Card className="rounded-[2.5rem] p-6 glass-card border-border/50 shadow-xl flex flex-col justify-between group cursor-default hover:bg-card transition-colors">
                    <div className="w-10 h-10 bg-warning/10 text-warning rounded-xl flex items-center justify-center mb-4 transition-transform group-hover:rotate-12">
                        <Clock className="w-5 h-5" />
                    </div>
                    <div>
                        <p className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground mb-1">System Health</p>
                        <h4 className="text-2xl font-black uppercase text-sm tracking-widest pt-1">Optimal</h4>
                    </div>
                </Card>
                <Card className="rounded-[2.5rem] p-6 bg-primary text-primary-foreground shadow-2xl shadow-primary/20 flex flex-col justify-between overflow-hidden relative group">
                    <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center mb-4 relative z-10">
                        <ShieldCheck className="w-5 h-5" />
                    </div>
                    <div className="relative z-10">
                        <p className="text-[10px] font-black uppercase tracking-[0.2em] text-primary-foreground/60 mb-1">Institutional Ops</p>
                        <h4 className="text-2xl font-black">Secured</h4>
                    </div>
                    <ShieldCheck className="absolute right-[-10%] bottom-[-10%] w-24 h-24 opacity-10 group-hover:scale-110 transition-transform" />
                </Card>
            </div>

            {/* Plans Grid */}
            <div className="space-y-8">
                <div className="flex items-center gap-4 px-2">
                    <h3 className="text-xl font-black uppercase tracking-tight text-foreground whitespace-nowrap">Active Financial Ledger</h3>
                    <div className="h-[1px] w-full bg-border/40" />
                </div>

                {isLoading ? (
                    <div className="flex flex-col items-center justify-center py-24 gap-4">
                        <Loader2 className="h-10 w-10 animate-spin text-primary" />
                        <p className="font-bold text-muted-foreground animate-pulse">Scanning objective clusters...</p>
                    </div>
                ) : contributions.length === 0 ? (
                    <Card className="rounded-[3rem] border-2 border-dashed border-border/50 py-24 bg-muted/10 text-center">
                        <div className="space-y-4 max-w-md mx-auto">
                            <Target className="h-12 w-12 text-muted-foreground/30 mx-auto" />
                            <h3 className="text-2xl font-black">No Active Objectives</h3>
                            <p className="text-muted-foreground font-medium italic">You haven't initiated any capital accumulation plans yet. Join a syndicate to begin your journey.</p>
                            <Button onClick={() => window.location.href = '/dashboard/groups'} className="mt-4 h-12 px-8 rounded-xl font-black bg-primary">Explore Syndicates</Button>
                        </div>
                    </Card>
                ) : (
                    <div className="grid gap-6">
                        {contributions.map((plan) => (
                            <ContributionCard
                                key={plan.id}
                                plan={plan}
                                onToggleAutoDebit={() => toggleAutoDebit(plan.id, plan.autoDebit)}
                                isProcessing={isProcessing === plan.id}
                                onSuccess={fetchContributions}
                            />
                        ))}
                    </div>
                )}
            </div>
        </div>
    )
}

function ContributionCard({
    plan,
    onToggleAutoDebit,
    isProcessing,
    onSuccess
}: {
    plan: Contribution,
    onToggleAutoDebit: () => void,
    isProcessing: boolean,
    onSuccess: () => void
}) {
    return (
        <Card className="rounded-[2.5rem] border-border/50 shadow-xl overflow-hidden glass-card group hover:border-primary/30 transition-all flex flex-col xl:flex-row">
            <div className="p-8 flex-1 flex flex-col justify-between">
                <div className="space-y-6">
                    <div className="flex flex-wrap items-center justify-between gap-4">
                        <div className="flex items-center gap-3">
                            <Badge variant="outline" className="px-3 py-1 rounded-full bg-primary/10 text-primary text-[10px] font-black uppercase tracking-widest border-0">
                                {plan.frequency} Cycle
                            </Badge>
                            <Badge variant="outline" className={cn(
                                "px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest border-0",
                                plan.status === 'active' ? "bg-success/10 text-success" : "bg-muted text-muted-foreground"
                            )}>
                                <div className={cn("w-1.5 h-1.5 rounded-full mr-1.5", plan.status === 'active' ? "bg-success animate-pulse" : "bg-muted-foreground")} />
                                {plan.status}
                            </Badge>
                        </div>
                        <div className="flex items-center gap-4 bg-muted/30 px-4 py-2 rounded-2xl border border-border/40">
                            <div className="flex items-center gap-2">
                                <Sparkles className={cn("w-4 h-4", plan.autoDebit ? "text-primary" : "text-muted-foreground")} />
                                <span className="text-[10px] font-black uppercase tracking-widest">Auto-Debit</span>
                            </div>
                            <Switch
                                checked={plan.autoDebit}
                                onCheckedChange={onToggleAutoDebit}
                                disabled={isProcessing}
                            />
                        </div>
                    </div>
                    <div>
                        <h3 className="text-3xl font-black text-foreground mb-1 group-hover:text-primary transition-colors tracking-tight">Objective #{plan.id.split('-')[0].toUpperCase()}</h3>
                        <div className="flex items-baseline gap-2">
                            <span className="text-5xl font-black tracking-tighter text-foreground">₦{plan.amount.toLocaleString()}</span>
                            <span className="text-sm font-bold text-muted-foreground italic uppercase tracking-widest">per pulse</span>
                        </div>
                    </div>
                </div>

                <div className="mt-10 space-y-4">
                    <div className="flex justify-between items-end">
                        <div className="space-y-1">
                            <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground italic">Liquidity Threshold</p>
                            <span className="text-xl font-black text-foreground">₦{plan.totalPaid.toLocaleString()} <span className="text-muted-foreground text-xs font-bold">Accumulated</span></span>
                        </div>
                        <span className="text-2xl font-black text-primary">Active</span>
                    </div>
                    <div className="h-4 w-full bg-muted rounded-full overflow-hidden shadow-inner border border-border/20">
                        <div className="h-full bg-gradient-to-r from-primary via-indigo-500 to-primary bg-[length:200%_100%] animate-shimmer rounded-full transition-all duration-1000 group-hover:opacity-90" style={{ width: `100%` }} />
                    </div>
                </div>
            </div>

            <div className="bg-muted/30 border-t xl:border-t-0 xl:border-l border-border/40 p-10 w-full xl:w-80 space-y-8 flex flex-col justify-center">
                <div className="space-y-6">
                    <div className="space-y-2">
                        <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Next Maturity</p>
                        <div className="flex items-center gap-3 text-foreground font-black">
                            <div className="w-10 h-10 rounded-xl bg-background flex items-center justify-center border border-border/40 shadow-sm">
                                <Calendar className="h-5 w-5 text-primary" />
                            </div>
                            <div className="flex flex-col">
                                <span className="text-lg leading-none">{new Date(plan.nextPaymentDate).toLocaleDateString('en-GB', { day: '2-digit', month: 'short' })}</span>
                                <span className="text-[10px] text-muted-foreground font-bold uppercase tracking-tighter">{new Date(plan.nextPaymentDate).getFullYear()}</span>
                            </div>
                        </div>
                    </div>
                    <div className="space-y-2">
                        <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Dossier Integrity</p>
                        <div className="flex items-center gap-3 text-success font-black">
                            <div className="w-10 h-10 rounded-xl bg-background flex items-center justify-center border border-border/40 shadow-sm">
                                <ShieldCheck className="h-5 w-5" />
                            </div>
                            <span className="text-sm font-bold uppercase tracking-widest">Verified</span>
                        </div>
                    </div>
                </div>

                <div className="space-y-3">
                    <PayContributionDialog
                        contributionId={plan.id}
                        amount={plan.amount}
                        currency={plan.currency}
                        onSuccess={onSuccess}
                    />
                    <Button variant="outline" className="w-full h-12 rounded-xl bg-transparent border-2 border-border/40 text-foreground font-black hover:bg-muted transition-all">
                        Configuration
                    </Button>
                </div>
            </div>
        </Card>
    );
}
