'use client';

import { useState } from 'react';
import { Loader2, Plus, ArrowRight } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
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
import api from '@/lib/api';

interface DepositDialogProps {
    walletId: string;
    currency: string;
    onSuccess: () => void;
}

export function DepositDialog({ walletId, currency, onSuccess }: DepositDialogProps) {
    const [open, setOpen] = useState(false);
    const [amount, setAmount] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [successUrl, setSuccessUrl] = useState<string | null>(null);

    const handleDeposit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);
        setError(null);

        try {
            const response = await api.post('/payments/deposit', {
                amount: Number(amount),
                currency: currency,
                channel: 'card'
            });

            // The backend returns the authorization URL from the payment gateway
            if (response.data.authorization_url) {
                setSuccessUrl(response.data.authorization_url);
                // In a real app, we might redirect or open in a new tab
                window.open(response.data.authorization_url, '_blank');
                setOpen(false);
                setAmount('');
                onSuccess();
            } else {
                // For MVP/Simulation, if no URL is returned, assume success
                setOpen(false);
                setAmount('');
                onSuccess();
            }
        } catch (err: any) {
            setError(err.response?.data?.message || 'Failed to initiate deposit');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <Dialog open={open} onOpenChange={(val) => {
            setOpen(val);
            if (!val) {
                setSuccessUrl(null);
                setError(null);
            }
        }}>
            <DialogTrigger asChild>
                <Button variant="outline" size="sm" className="flex-1 h-10 rounded-xl font-bold bg-background/50 border-border/50 hover:bg-background">
                    <Plus className="mr-2 h-4 w-4" /> Deposit
                </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[425px] rounded-[2rem]">
                <form onSubmit={handleDeposit}>
                    <DialogHeader>
                        <DialogTitle className="text-2xl font-black">Deposit {currency}</DialogTitle>
                        <DialogDescription className="font-bold italic">
                            Securely add funds to your digital vault.
                        </DialogDescription>
                    </DialogHeader>
                    <div className="grid gap-6 py-8">
                        <div className="space-y-3">
                            <Label htmlFor="amount" className="font-black uppercase tracking-widest text-xs text-muted-foreground ml-1">
                                Amount to Inject
                            </Label>
                            <div className="relative">
                                <span className="absolute left-4 top-1/2 -translate-y-1/2 font-black text-lg text-muted-foreground">
                                    {currency}
                                </span>
                                <Input
                                    id="amount"
                                    type="number"
                                    placeholder="0.00"
                                    className="pl-16 h-14 rounded-2xl border-2 border-border/50 font-black text-xl focus:border-primary transition-all bg-muted/20"
                                    value={amount}
                                    onChange={(e) => setAmount(e.target.value)}
                                    required
                                    min="100"
                                />
                            </div>
                            <p className="text-[10px] font-bold text-muted-foreground px-1 uppercase tracking-tight italic">
                                Institutional minimum: {currency} 100.00
                            </p>
                        </div>
                        {error && (
                            <div className="p-4 text-xs font-bold text-destructive bg-destructive/10 rounded-xl border border-destructive/20 animate-in fade-in slide-in-from-top-2">
                                {error}
                            </div>
                        )}
                    </div>
                    <DialogFooter>
                        <Button type="submit" disabled={isLoading || !amount} className="w-full h-14 rounded-2xl font-black text-lg shadow-xl shadow-primary/20 hover:scale-[1.01] transition-all">
                            {isLoading ? (
                                <>
                                    <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                                    Synchronizing...
                                </>
                            ) : (
                                <>
                                    Initialize Secure Deposit <ArrowRight className="ml-2 h-5 w-5" />
                                </>
                            )}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}
