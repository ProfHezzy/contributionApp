'use client';

import { useEffect, useState } from 'react';
import { Wallet, Loader2, Send, Plus, ArrowUpRight, ArrowDownLeft, ShieldCheck, MoreHorizontal, Activity, Clock, CreditCard } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { CreateWalletDialog } from '@/components/dashboard/create-wallet-dialog';
import { DepositDialog } from '@/components/dashboard/deposit-dialog';
import api from '@/lib/api';
import { useAuthStore } from '@/store/auth.store';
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
    isActive: boolean;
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

export default function WalletsPage() {
    const [wallets, setWallets] = useState<WalletData[]>([]);
    const [transactions, setTransactions] = useState<Transaction[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isTxLoading, setIsTxLoading] = useState(false);

    const fetchWallets = async () => {
        setIsLoading(true);
        try {
            const response = await api.get('/wallets');
            const fetchedWallets = response.data.wallets;
            setWallets(fetchedWallets);

            if (fetchedWallets.length > 0) {
                fetchTransactions(fetchedWallets[0].id);
            }
        } catch (error) {
            console.error('Failed to fetch wallets', error);
        } finally {
            setIsLoading(false);
        }
    };

    const fetchTransactions = async (walletId: string) => {
        setIsTxLoading(true);
        try {
            const response = await api.get(`/wallets/${walletId}/transactions?limit=10`);
            setTransactions(response.data.transactions);
        } catch (error) {
            console.error('Failed to fetch transactions', error);
        } finally {
            setIsTxLoading(false);
        }
    };

    const hydrated = useAuthStore(state => state.hydrated);

    useEffect(() => {
        if (hydrated) {
            fetchWallets();
        }
    }, [hydrated]);

    const totalBalance = wallets.reduce((acc, w) => acc + Number(w.balance), 0);
    const mainCurrency = wallets[0]?.currency || 'NGN';

    const formattedTotal = new Intl.NumberFormat('en-NG', {
        style: 'currency',
        currency: mainCurrency,
        maximumFractionDigits: 0
    }).format(totalBalance);

    return (
        <div className="space-y-10 pb-10">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
                <div className="space-y-2">
                    <div className="flex items-center gap-2 text-primary font-bold text-sm uppercase tracking-[0.2em]">
                        <Wallet className="w-4 h-4" />
                        Asset Management
                    </div>
                    <h2 className="text-4xl font-black tracking-tight text-foreground">Wallets <span className="text-primary/50">.</span></h2>
                    <p className="text-muted-foreground font-medium text-lg">Manage your multi-currency assets and liquidity.</p>
                </div>
                <div className="flex items-center gap-3">
                    <CreateWalletDialog onSuccess={fetchWallets} />
                </div>
            </div>

            {/* Total Balance Overview */}
            <Card className="bg-gradient-to-r from-primary to-primary/80 text-primary-foreground border-0 shadow-2xl shadow-primary/20 rounded-[2.5rem] overflow-hidden relative p-10 group">
                <div className="absolute top-0 right-0 p-12 opacity-10 group-hover:scale-110 transition-transform">
                    <Activity className="h-40 w-40" />
                </div>
                <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-8">
                    <div className="space-y-4">
                        <div className="flex items-center gap-2 text-primary-foreground/70 font-bold uppercase tracking-widest text-xs">
                            <ShieldCheck className="w-4 h-4" /> Consolidated Value (Est.)
                        </div>
                        <div className="text-5xl md:text-6xl font-black tracking-tighter">
                            {isLoading ? '--' : formattedTotal}
                        </div>
                    </div>
                    <div className="flex gap-3">
                        <Button className="h-14 px-8 rounded-2xl bg-white text-primary font-black shadow-xl hover:bg-white/90">
                            Transfer Funds
                        </Button>
                    </div>
                </div>
            </Card>

            {/* Wallets Section */}
            <div className="space-y-6">
                <div className="flex items-center justify-between px-2">
                    <h3 className="text-xl font-black text-foreground uppercase tracking-tight">Your Digital Vaults</h3>
                    <div className="h-[1px] flex-1 bg-border/40 mx-6 hidden md:block" />
                    <Button variant="ghost" size="sm" className="font-bold text-muted-foreground hover:text-primary">
                        Manage Currencies
                    </Button>
                </div>

                {isLoading ? (
                    <div className="flex flex-col items-center justify-center p-20 space-y-4">
                        <Loader2 className="h-10 w-10 animate-spin text-primary" />
                        <p className="font-bold text-muted-foreground animate-pulse">Synchronizing ledger...</p>
                    </div>
                ) : wallets.length === 0 ? (
                    <Card className="rounded-[2.5rem] border-dashed border-2 py-20 bg-muted/20 flex flex-col items-center gap-4 text-center">
                        <div className="w-16 h-16 rounded-2xl bg-muted flex items-center justify-center">
                            <Plus className="w-8 h-8 text-muted-foreground/50" />
                        </div>
                        <div className="space-y-1">
                            <p className="text-xl font-black">No active wallets</p>
                            <p className="text-muted-foreground font-medium">Create your first wallet to start contributing.</p>
                        </div>
                        <CreateWalletDialog onSuccess={fetchWallets} />
                    </Card>
                ) : (
                    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                        {wallets.map((wallet) => (
                            <Card key={wallet.id} className="glass-card rounded-[2rem] border-border/50 shadow-xl group hover:border-primary/30 transition-all overflow-hidden relative">
                                <CardHeader className="pb-4 flex flex-row items-center justify-between relative z-10">
                                    <div className="space-y-1">
                                        <CardTitle className="text-xs font-black uppercase tracking-widest text-muted-foreground flex items-center gap-2">
                                            <div className="w-2 h-2 rounded-full bg-success" />
                                            {wallet.currency} Node
                                        </CardTitle>
                                        <CardDescription className="font-bold">{wallet.isActive ? 'Operation Status: Live' : 'Maintenance Mode'}</CardDescription>
                                    </div>
                                    <Button variant="ghost" size="icon" className="rounded-xl opacity-0 group-hover:opacity-100 transition-opacity" onClick={() => fetchTransactions(wallet.id)}>
                                        <Activity className="h-5 w-5" />
                                    </Button>
                                </CardHeader>
                                <CardContent className="pb-8 relative z-10">
                                    <div className="text-3xl font-black tracking-tight mb-2">
                                        {new Intl.NumberFormat('en-US', { style: 'currency', currency: wallet.currency }).format(wallet.balance)}
                                    </div>
                                    <div className="flex gap-2">
                                        <div className="px-2 py-1 rounded-md bg-muted text-[10px] font-bold text-muted-foreground uppercase tracking-tighter">Verified</div>
                                        <div className="px-2 py-1 rounded-md bg-success/10 text-[10px] font-bold text-success uppercase tracking-tighter">Liquid</div>
                                    </div>
                                </CardContent>
                                <CardFooter className="bg-muted/30 border-t border-border/40 p-4 flex gap-3 relative z-10 transition-all group-hover:bg-muted/50">
                                    <Button variant="outline" size="sm" className="flex-1 h-10 rounded-xl font-bold bg-background/50 border-border/50 hover:bg-background">
                                        <Send className="mr-2 h-4 w-4" /> Send
                                    </Button>
                                    <DepositDialog
                                        walletId={wallet.id}
                                        currency={wallet.currency}
                                        onSuccess={fetchWallets}
                                    />
                                </CardFooter>
                                <div className="absolute bottom-[-10%] right-[-10%] w-24 h-24 bg-primary/5 rounded-full blur-2xl group-hover:bg-primary/10 transition-colors" />
                            </Card>
                        ))}
                    </div>
                )}
            </div>

            {/* Recent Activity */}
            <Card className="rounded-[3rem] border-border/50 overflow-hidden bg-card/60 backdrop-blur-md shadow-2xl shadow-black/5">
                <CardHeader className="p-8 border-b border-border/40 flex flex-row items-center justify-between">
                    <div>
                        <CardTitle className="text-2xl font-black">History & Audits</CardTitle>
                        <CardDescription className="font-bold italic">End-to-end encrypted transaction logs</CardDescription>
                    </div>
                </CardHeader>
                <CardContent className="p-0">
                    {isTxLoading ? (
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
                                        <div className="flex items-center gap-2 justify-end">
                                            <Badge variant={tx.status === 'COMPLETED' ? 'outline' : 'secondary'} className="rounded-lg text-[10px] font-black uppercase">
                                                {tx.status}
                                            </Badge>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div className="flex flex-col items-center justify-center py-24 px-8 text-center space-y-4">
                            <div className="w-16 h-16 rounded-2xl bg-muted/50 flex items-center justify-center opacity-40">
                                <Activity className="w-8 h-8" />
                            </div>
                            <p className="text-muted-foreground font-bold">No recent movement detected on this ledger.</p>
                        </div>
                    )}
                </CardContent>
            </Card>
        </div>
    );
}
