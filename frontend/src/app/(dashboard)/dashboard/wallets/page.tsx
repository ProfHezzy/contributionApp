'use client';

import { useEffect, useState } from 'react';
import { Wallet, Loader2, Send } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { CreateWalletDialog } from '@/components/dashboard/create-wallet-dialog';
import { DepositDialog } from '@/components/dashboard/deposit-dialog';
import api from '@/lib/api';

interface WalletData {
    id: string;
    currency: string;
    balance: number;
    isActive: boolean;
}

export default function WalletsPage() {
    const [wallets, setWallets] = useState<WalletData[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    const fetchWallets = async () => {
        setIsLoading(true);
        try {
            const response = await api.get('/wallets');
            setWallets(response.data.wallets);
        } catch (error) {
            console.error('Failed to fetch wallets', error);
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        fetchWallets();
    }, []);

    const totalBalance = wallets.reduce((acc, w) => acc + Number(w.balance), 0);
    // Rough estimation if mixed currencies, but for MVP assuming single main currency or just summing for display
    const mainCurrency = wallets[0]?.currency || 'NGN';

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h2 className="text-2xl font-bold tracking-tight">Wallets</h2>
                    <p className="text-muted-foreground">Manage your funds and create new wallets.</p>
                </div>
                <div className="flex gap-2">
                    <CreateWalletDialog onSuccess={fetchWallets} />
                </div>
            </div>

            {/* Total Balance Overview */}
            <Card className="bg-primary text-primary-foreground">
                <CardHeader>
                    <CardTitle className="text-primary-foreground/80 font-medium text-sm">Total Balance (Est.)</CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="text-4xl font-bold">
                        {new Intl.NumberFormat('en-NG', { style: 'currency', currency: mainCurrency }).format(totalBalance)}
                    </div>
                </CardContent>
            </Card>

            {/* Wallets Grid */}
            <div>
                <h3 className="text-lg font-medium mb-4">Your Wallets</h3>
                {isLoading ? (
                    <div className="flex justify-center p-8">
                        <Loader2 className="h-8 w-8 animate-spin text-primary" />
                    </div>
                ) : wallets.length === 0 ? (
                    <Card className="p-8 text-center text-muted-foreground">
                        No wallets found. Create one to get started.
                    </Card>
                ) : (
                    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                        {wallets.map((wallet) => (
                            <Card key={wallet.id}>
                                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                                    <CardTitle className="text-sm font-medium">{wallet.currency} Wallet</CardTitle>
                                    <Wallet className="h-4 w-4 text-muted-foreground" />
                                </CardHeader>
                                <CardContent>
                                    <div className="text-2xl font-bold">
                                        {new Intl.NumberFormat('en-US', { style: 'currency', currency: wallet.currency }).format(wallet.balance)}
                                    </div>
                                    <p className="text-xs text-muted-foreground">{wallet.isActive ? 'Active' : 'Inactive'}</p>
                                </CardContent>
                                <CardFooter className="flex justify-between">
                                    <Button variant="outline" size="sm" className="w-full mr-2">
                                        <Send className="mr-2 h-4 w-4" /> Transfer
                                    </Button>
                                    <DepositDialog
                                        walletId={wallet.id}
                                        currency={wallet.currency}
                                        onSuccess={fetchWallets}
                                    />
                                </CardFooter>
                            </Card>
                        ))}
                    </div>
                )}
            </div>

            {/* Placeholder for transactions */}
            <Card>
                <CardHeader>
                    <CardTitle>Recent Transactions</CardTitle>
                    <CardDescription>Select a wallet to view full history.</CardDescription>
                </CardHeader>
                <CardContent>
                    <p className="text-sm text-muted-foreground text-center py-4">
                        Transaction history will appear here.
                    </p>
                </CardContent>
            </Card>
        </div>
    );
}
