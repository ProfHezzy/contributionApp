'use client';

import { useState, useEffect } from 'react';
import { Loader2, Wallet } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import api from '@/lib/api';

interface PayContributionDialogProps {
    contributionId: string;
    amount: number;
    currency: string;
    onSuccess: () => void;
}

interface Wallet {
    id: string;
    currency: string;
    balance: number;
}

export function PayContributionDialog({ contributionId, amount, currency, onSuccess }: PayContributionDialogProps) {
    const [open, setOpen] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [wallets, setWallets] = useState<Wallet[]>([]);
    const [selectedWalletId, setSelectedWalletId] = useState<string>('');
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        if (open) {
            fetchWallets();
        }
    }, [open]);

    const fetchWallets = async () => {
        try {
            const response = await api.get('/wallets');
            // Filter wallets that match contribution currency and have sufficient balance
            const validWallets = response.data.wallets.filter((w: Wallet) =>
                w.currency === currency && Number(w.balance) >= amount
            );
            setWallets(validWallets);
        } catch (err) {
            console.error('Failed to fetch wallets');
        }
    };

    const handlePayment = async () => {
        if (!selectedWalletId) return;

        setIsLoading(true);
        setError(null);
        try {
            await api.post(`/contributions/${contributionId}/pay`, {
                walletId: selectedWalletId,
                amount: amount,
            });
            setOpen(false);
            onSuccess();
        } catch (err: any) {
            setError(err.response?.data?.message || 'Payment failed');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                <Button variant="default" className="w-full">
                    <Wallet className="mr-2 h-4 w-4" /> Pay Now
                </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[425px]">
                <DialogHeader>
                    <DialogTitle>Make Contribution Payment</DialogTitle>
                    <DialogDescription>
                        Pay <b>{currency} {amount.toLocaleString()}</b> from your wallet.
                    </DialogDescription>
                </DialogHeader>
                <div className="grid gap-4 py-4">
                    <div className="space-y-2">
                        <Label htmlFor="wallet">Select Wallet</Label>
                        <Select onValueChange={setSelectedWalletId}>
                            <SelectTrigger>
                                <SelectValue placeholder="Select a wallet" />
                            </SelectTrigger>
                            <SelectContent>
                                {wallets.length === 0 ? (
                                    <SelectItem value="disabled" disabled>No sufficient wallet balance</SelectItem>
                                ) : (
                                    wallets.map((wallet) => (
                                        <SelectItem key={wallet.id} value={wallet.id}>
                                            {wallet.currency} Wallet (Bal: {Number(wallet.balance).toLocaleString()})
                                        </SelectItem>
                                    ))
                                )}
                            </SelectContent>
                        </Select>
                        {wallets.length === 0 && (
                            <p className="text-xs text-red-500">You need a {currency} wallet with at least {amount.toLocaleString()} to pay.</p>
                        )}
                    </div>

                    {error && <div className="p-3 text-sm text-red-500 bg-red-50 rounded-md">{error}</div>}
                </div>
                <DialogFooter>
                    <Button onClick={handlePayment} disabled={isLoading || !selectedWalletId}>
                        {isLoading ? (
                            <>
                                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                Processing...
                            </>
                        ) : (
                            "Confirm Payment"
                        )}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
