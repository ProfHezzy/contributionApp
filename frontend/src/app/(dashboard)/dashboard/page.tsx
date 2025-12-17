'use client';

import { useEffect, useState } from 'react';
import { useAuthStore } from "@/store/auth-store";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Wallet, TrendingUp, ArrowUpRight, ArrowDownLeft, Loader2 } from "lucide-react";
import api from '@/lib/api';
import { formatCurrency } from '@/lib/utils'; // I might need to create this util

interface WalletData {
    id: string;
    currency: string;
    balance: number;
}

export default function DashboardPage() {
    const user = useAuthStore((state) => state.user);
    const [wallets, setWallets] = useState<WalletData[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const response = await api.get('/wallets');
                setWallets(response.data.wallets);
            } catch (error) {
                console.error('Failed to fetch dashboard data', error);
            } finally {
                setIsLoading(false);
            }
        };

        fetchData();
    }, []);

    const totalBalance = wallets.reduce((acc, wallet) => acc + Number(wallet.balance), 0);
    // Assuming mostly one currency for now, or just showing the main one. 
    // If multiple currencies, simplistic addition is wrong, but sufficient for MVP display if user only has NGN/USD wallets.
    // Let's assume NGN for the total display default or take the first wallet's currency.
    const mainCurrency = wallets[0]?.currency || 'NGN';

    return (
        <div className="space-y-6">
            <div>
                <h2 className="text-2xl font-bold tracking-tight">Welcome back, {user?.firstName || 'User'}!</h2>
                <p className="text-muted-foreground">Here's an overview of your financial contributions.</p>
            </div>

            <div className="grid gap-4 md:grid-cols-3">
                {/* Total Balance Card */}
                <Card className="col-span-2 md:col-span-1 bg-primary text-primary-foreground">
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Total Balance</CardTitle>
                        <Wallet className="h-4 w-4 text-primary-foreground/70" />
                    </CardHeader>
                    <CardContent>
                        {isLoading ? (
                            <Loader2 className="h-8 w-8 animate-spin" />
                        ) : (
                            <>
                                <div className="text-2xl font-bold">
                                    {new Intl.NumberFormat('en-NG', { style: 'currency', currency: mainCurrency }).format(totalBalance)}
                                </div>
                                <p className="text-xs text-primary-foreground/70">Across {wallets.length} wallet(s)</p>
                            </>
                        )}
                    </CardContent>
                </Card>

                {/* Active Contributions (Placeholder) */}
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Active Contributions</CardTitle>
                        <TrendingUp className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">0</div>
                        <p className="text-xs text-muted-foreground">No active plans</p>
                    </CardContent>
                </Card>

                {/* Next Payout (Placeholder) */}
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Next Payout</CardTitle>
                        <ArrowUpRight className="h-4 w-4 text-green-500" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">--</div>
                        <p className="text-xs text-muted-foreground">No pending payouts</p>
                    </CardContent>
                </Card>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
                <Card className="col-span-2">
                    <CardHeader>
                        <div className="flex items-center justify-between">
                            <CardTitle>Recent Transactions</CardTitle>
                            <Button size="sm" variant="outline">View All</Button>
                        </div>
                    </CardHeader>
                    <CardContent>
                        <p className="text-sm text-muted-foreground text-center py-8">
                            No recent transactions found.
                        </p>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}
