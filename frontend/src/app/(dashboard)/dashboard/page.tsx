'use client';

import { useEffect, useState } from 'react';
import { useAuthStore } from "@/store/auth.store";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Wallet, TrendingUp, ArrowUpRight, ArrowDownLeft, Loader2, Plus, ShieldCheck, ChevronRight, PieChart, Activity, Clock, CreditCard } from "lucide-react";
import api from '@/lib/api';
import { OnboardingGuide } from '@/components/dashboard/onboarding-guide';
import { Badge } from '@/components/ui/badge';

const formatDate = (date: string | Date) => {
    return new Intl.DateTimeFormat('en-GB', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
    }).format(new Date(date)).replace(',', ' •');
};

interface WalletData {
    id: string;
    currency: string;
    balance: number;
}

interface Contribution {
    id: string;
    amount: number;
    currency: string;
    status: string;
    frequency: string;
    nextPaymentDate: string;
}

interface Transaction {
    id: string;
    type: 'DEPOSIT' | 'WITHDRAWAL' | 'CONTRIBUTION_PAYMENT' | 'PAYOUT' | 'TRANSFER';
    amount: number;
    currency: string;
    status: 'PENDING' | 'COMPLETED' | 'FAILED';
    description: string;
    createdAt: string;
}

export default function DashboardPage() {
    const user = useAuthStore((state) => state.user);
    const hydrated = useAuthStore((state) => state.hydrated);
    const [wallets, setWallets] = useState<WalletData[]>([]);
    const [contributions, setContributions] = useState<Contribution[]>([]);
    const [transactions, setTransactions] = useState<Transaction[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const [walletsRes, contributionsRes] = await Promise.all([
                    api.get('/wallets'),
                    api.get('/contributions')
                ]);

                setWallets(walletsRes.data.wallets);
                setContributions(contributionsRes.data.contributions);

                // Fetch transactions for the first wallet if it exists
                if (walletsRes.data.wallets.length > 0) {
                    const txRes = await api.get(`/wallets/${walletsRes.data.wallets[0].id}/transactions?limit=5`);
                    setTransactions(txRes.data.transactions);
                }
            } catch (error) {
                console.error('Failed to fetch dashboard data', error);
            } finally {
                setIsLoading(false);
            }
        };

        if (hydrated) {
            fetchData();
        }
    }, [hydrated]);

    const totalBalance = wallets.reduce((acc, wallet) => acc + Number(wallet.balance), 0);
    const mainCurrency = wallets[0]?.currency || 'NGN';

    const formattedBalance = new Intl.NumberFormat('en-NG', {
        style: 'currency',
        currency: mainCurrency,
        maximumFractionDigits: 0
    }).format(totalBalance);

    const activeContributions = contributions.filter(c => c.status === 'ACTIVE').length;
    const pendingPayouts = transactions.filter(t => t.type === 'PAYOUT' && t.status === 'PENDING').length;

    return (
        <div className="space-y-10 pb-10">
            <OnboardingGuide />
            {/* Page Header */}
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
                <div className="space-y-2">
                    <div className="flex items-center gap-2 text-primary font-bold text-sm uppercase tracking-[0.2em]">
                        <Activity className="w-4 h-4" />
                        Live Overview
                    </div>
                    <h2 className="text-4xl font-black tracking-tight text-foreground">
                        Welcome, {user?.firstName || 'User'} <span className="text-primary/50">.</span>
                    </h2>
                    <p className="text-muted-foreground font-medium text-lg">Your financial ecosystem at a glance.</p>
                </div>
                <div className="flex items-center gap-3">
                    <Button variant="outline" className="h-12 px-6 rounded-2xl font-bold border-2 hover:bg-muted transition-all">
                        Generate Report
                    </Button>
                    <Button className="h-12 px-6 rounded-2xl font-bold shadow-xl shadow-primary/20 hover:scale-[1.02] transition-all">
                        <Plus className="w-5 h-5 mr-2" /> Create New Group
                    </Button>
                </div>
            </div>

            {/* Main Stats Grid */}
            <div className="grid gap-6 md:grid-cols-3">
                {/* Total Balance Card */}
                <Card className="md:col-span-2 bg-primary text-primary-foreground border-0 shadow-2xl shadow-primary/20 rounded-[2.5rem] overflow-hidden relative group">
                    <div className="absolute top-0 right-0 p-10 opacity-10 transition-transform group-hover:scale-110">
                        <Wallet className="h-32 w-32" />
                    </div>
                    <CardHeader className="pt-10 px-10 pb-0">
                        <div className="flex items-center gap-2 text-primary-foreground/70 font-bold uppercase tracking-widest text-xs">
                            <ShieldCheck className="w-4 h-4" /> Secure Capital
                        </div>
                    </CardHeader>
                    <CardContent className="p-10 pt-4">
                        {isLoading ? (
                            <Loader2 className="h-12 w-12 animate-spin" />
                        ) : (
                            <div className="space-y-8">
                                <div className="space-y-1">
                                    <div className="text-5xl md:text-6xl font-black tracking-tighter">
                                        {formattedBalance}
                                    </div>
                                    <p className="text-primary-foreground/60 font-bold text-lg">Across {wallets.length || 0} diversified wallet{wallets.length !== 1 ? 's' : ''}</p>
                                </div>
                                <div className="flex items-center gap-6">
                                    <div className="flex items-center gap-2 bg-white/10 px-4 py-2 rounded-xl text-sm font-bold backdrop-blur-md">
                                        <ArrowUpRight className="text-success h-5 w-5" />
                                        +0.0% Growth
                                    </div>
                                    <div className="flex items-center gap-2 bg-white/10 px-4 py-2 rounded-xl text-sm font-bold backdrop-blur-md cursor-pointer hover:bg-white/20 transition-all">
                                        <Plus className="h-5 w-5" />
                                        Add Funds
                                    </div>
                                </div>
                            </div>
                        )}
                    </CardContent>
                </Card>

                <div className="space-y-6">
                    {/* Active Contributions */}
                    <Card className="rounded-[2.5rem] border-border/50 shadow-xl shadow-black/5 glass-card overflow-hidden group">
                        <CardHeader className="flex flex-row items-center justify-between pb-2">
                            <CardTitle className="text-xs font-black uppercase tracking-widest text-muted-foreground">Active Cycles</CardTitle>
                            <div className="p-2 bg-info/10 text-info rounded-xl group-hover:rotate-12 transition-transform">
                                <TrendingUp className="h-5 w-5" />
                            </div>
                        </CardHeader>
                        <CardContent>
                            <div className="text-4xl font-black mb-1">{isLoading ? '--' : activeContributions}</div>
                            <div className="flex items-center justify-between">
                                <p className="text-sm text-muted-foreground font-bold italic">
                                    {activeContributions > 0 ? 'Healthy contribution flow' : 'No active flows'}
                                </p>
                                <ChevronRight className="w-5 h-5 text-primary opacity-0 group-hover:opacity-100 transition-all" />
                            </div>
                        </CardContent>
                    </Card>

                    {/* Pending Payouts */}
                    <Card className="rounded-[2.5rem] border-border/50 shadow-xl shadow-black/5 glass-card overflow-hidden group">
                        <CardHeader className="flex flex-row items-center justify-between pb-2">
                            <CardTitle className="text-xs font-black uppercase tracking-widest text-muted-foreground">Expected Payouts</CardTitle>
                            <div className="p-2 bg-success/10 text-success rounded-xl group-hover:rotate-12 transition-transform">
                                <PieChart className="h-5 w-5" />
                            </div>
                        </CardHeader>
                        <CardContent>
                            <div className="text-4xl font-black mb-1">{isLoading ? '--' : pendingPayouts}</div>
                            <div className="flex items-center justify-between">
                                <p className="text-sm text-muted-foreground font-bold italic">
                                    {pendingPayouts > 0 ? 'Disbursements arriving' : 'No pending payouts'}
                                </p>
                                <ChevronRight className="w-5 h-5 text-primary opacity-0 group-hover:opacity-100 transition-all" />
                            </div>
                        </CardContent>
                    </Card>
                </div>
            </div>

            {/* Bottom Section */}
            <div className="grid gap-8 lg:grid-cols-5">
                {/* Transactions */}
                <Card className="lg:col-span-3 rounded-[3rem] border-border/50 shadow-2xl shadow-black/5 bg-card/60 backdrop-blur-md overflow-hidden">
                    <CardHeader className="p-8 border-b border-border/40">
                        <div className="flex items-center justify-between">
                            <div>
                                <CardTitle className="text-2xl font-black">Audit Log</CardTitle>
                                <CardDescription className="font-bold">Institutional transaction history</CardDescription>
                            </div>
                            <Button variant="ghost" className="font-bold text-primary hover:bg-primary/5 px-4 rounded-xl">View Master Ledger</Button>
                        </div>
                    </CardHeader>
                    <CardContent className="p-0">
                        {isLoading ? (
                            <div className="flex justify-center py-20">
                                <Loader2 className="h-8 w-8 animate-spin text-primary" />
                            </div>
                        ) : transactions.length > 0 ? (
                            <div className="divide-y divide-border/40">
                                {transactions.map((tx) => (
                                    <div key={tx.id} className="p-6 flex items-center justify-between hover:bg-muted/30 transition-colors">
                                        <div className="flex items-center gap-4">
                                            <div className={`w-12 h-12 rounded-2xl flex items-center justify-center ${tx.type === 'DEPOSIT' ? 'bg-success/10 text-success' :
                                                tx.type === 'WITHDRAWAL' ? 'bg-destructive/10 text-destructive' :
                                                    'bg-primary/10 text-primary'
                                                }`}>
                                                {tx.type === 'DEPOSIT' ? <ArrowDownLeft className="w-6 h-6" /> :
                                                    tx.type === 'WITHDRAWAL' ? <ArrowUpRight className="w-6 h-6" /> :
                                                        <CreditCard className="w-6 h-6" />}
                                            </div>
                                            <div>
                                                <p className="font-black text-foreground">{tx.description}</p>
                                                <div className="flex items-center gap-2 text-xs font-bold text-muted-foreground">
                                                    <Clock className="w-3 h-3" />
                                                    {formatDate(tx.createdAt)}
                                                </div>
                                            </div>
                                        </div>
                                        <div className="text-right">
                                            <p className={`font-black text-lg ${tx.type === 'DEPOSIT' ? 'text-success' : 'text-foreground'
                                                }`}>
                                                {tx.type === 'DEPOSIT' ? '+' : '-'}{new Intl.NumberFormat('en-NG', {
                                                    style: 'currency',
                                                    currency: tx.currency,
                                                }).format(tx.amount)}
                                            </p>
                                            <Badge variant={tx.status === 'COMPLETED' ? 'outline' : 'secondary'} className="rounded-lg text-[10px] font-black uppercase">
                                                {tx.status}
                                            </Badge>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <div className="flex flex-col items-center justify-center py-24 px-8 text-center space-y-4">
                                <div className="w-20 h-20 rounded-[2rem] bg-muted/50 flex items-center justify-center border-2 border-dashed border-border/50">
                                    <Activity className="w-8 h-8 text-muted-foreground/50" />
                                </div>
                                <div className="space-y-1">
                                    <p className="text-xl font-black text-foreground">Clear Ledger</p>
                                    <p className="text-muted-foreground font-medium max-w-[280px]">Your transaction history is verified and currently up to date.</p>
                                </div>
                            </div>
                        )}
                    </CardContent>
                </Card>

                {/* Quick Actions / Insights */}
                <div className="lg:col-span-2 space-y-8">
                    <Card className="rounded-[2.5rem] bg-gradient-to-br from-indigo-600 to-blue-700 text-white border-0 shadow-2xl relative overflow-hidden p-8">
                        <div className="relative z-10 space-y-6">
                            <div className="w-12 h-12 bg-white/20 rounded-2xl flex items-center justify-center backdrop-blur-md">
                                <Plus className="w-6 h-6" />
                            </div>
                            <div className="space-y-2">
                                <h3 className="text-2xl font-black">Financial Freedom is Shared</h3>
                                <p className="font-bold opacity-80 text-sm">Join an existing contribution circle or start yours to grow together.</p>
                            </div>
                            <Button className="w-full h-12 bg-white text-indigo-700 font-bold rounded-xl hover:bg-white/90">
                                Explore Global Groups
                            </Button>
                        </div>
                        <div className="absolute top-[-10%] right-[-10%] w-40 h-40 bg-white/10 rounded-full blur-3xl" />
                    </Card>

                    <Card className="rounded-[2.5rem] border-border/50 shadow-xl p-8 glass-card border-2 border-dashed flex flex-col items-center text-center justify-center min-h-[240px] space-y-4 group cursor-pointer hover:border-primary/50 transition-all">
                        <div className="p-4 bg-muted/50 rounded-2xl group-hover:scale-110 transition-transform">
                            <Plus className="w-6 h-6 text-muted-foreground" />
                        </div>
                        <p className="font-black text-muted-foreground uppercase tracking-widest text-xs">Custom Dashboard Module</p>
                    </Card>
                </div>
            </div>
        </div>
    );
}
