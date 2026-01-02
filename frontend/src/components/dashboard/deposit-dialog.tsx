'use client';

import { useState, useEffect } from 'react';
import { Loader2, Plus, ArrowRight } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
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
import { PaymentMethodSelector } from './payment-method-selector';

interface DepositDialogProps {
    walletId: string;
    currency: string;
    onSuccess: () => void;
}

export function DepositDialog({ walletId, currency, onSuccess }: DepositDialogProps) {
    const [open, setOpen] = useState(false);
    const [amount, setAmount] = useState('');
    const [saveCard, setSaveCard] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [successUrl, setSuccessUrl] = useState<string | null>(null);

    // Payment Methods State
    const [paymentMethods, setPaymentMethods] = useState<any[]>([]);
    const [selectedMethod, setSelectedMethod] = useState<string>('new_card');
    const [loadingMethods, setLoadingMethods] = useState(false);

    useEffect(() => {
        if (open) {
            fetchPaymentMethods();
        }
    }, [open]);

    const fetchPaymentMethods = async () => {
        setLoadingMethods(true);
        try {
            const response = await api.get('/payment-methods');
            setPaymentMethods(response.data);

            // Auto-select default if exists
            const defaultMethod = response.data.find((m: any) => m.isDefault);
            if (defaultMethod) {
                setSelectedMethod(defaultMethod.id);
            }
        } catch (error) {
            console.error('Failed to fetch payment methods', error);
        } finally {
            setLoadingMethods(false);
        }
    };

    const handleDeposit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);
        setError(null);

        try {
            const payload: any = {
                amount: Number(amount),
                currency: currency,
                channel: 'card',
            };

            if (selectedMethod === 'new_card') {
                payload.saveCard = saveCard;
            } else if (selectedMethod !== 'bank_transfer') {
                payload.paymentMethodId = selectedMethod;
            }

            const response = await api.post('/payments/deposit', payload);

            // The backend returns the authorization URL from the payment gateway
            if (response.data.authorizationUrl) {
                // Open the authorization URL
                window.open(response.data.authorizationUrl, '_blank');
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
                setSaveCard(false);
                setSelectedMethod('new_card');
            }
        }}>
            <DialogTrigger asChild>
                <Button variant="outline" size="sm" className="flex-1 h-10 rounded-xl font-bold bg-background/50 border-border/50 hover:bg-background">
                    <Plus className="mr-2 h-4 w-4" /> Deposit
                </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[425px] rounded-[2rem] max-h-[90vh] overflow-y-auto">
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

                        <div className="space-y-3">
                            <Label className="font-black uppercase tracking-widest text-xs text-muted-foreground ml-1">
                                Payment Method
                            </Label>
                            {loadingMethods ? (
                                <div className="flex items-center justify-center p-8">
                                    <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
                                </div>
                            ) : (
                                <PaymentMethodSelector
                                    methods={paymentMethods}
                                    selectedMethodId={selectedMethod}
                                    onSelect={setSelectedMethod}
                                />
                            )}
                        </div>

                        {selectedMethod === 'new_card' && (
                            <div className="flex items-center justify-between p-4 rounded-2xl bg-muted/30 border border-border/50 animate-in fade-in slide-in-from-top-2">
                                <div className="space-y-0.5">
                                    <Label className="text-sm font-bold block">Save Payment Method</Label>
                                    <p className="text-[10px] text-muted-foreground font-medium">Securely store for future contributions</p>
                                </div>
                                <Switch
                                    checked={saveCard}
                                    onCheckedChange={setSaveCard}
                                />
                            </div>
                        )}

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
