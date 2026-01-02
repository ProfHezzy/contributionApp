'use client';

import { useState } from 'react';
import { Send, CheckCircle2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog";
import api from '@/lib/api';

export function SendDialog() {
    return (
        <Dialog>
            <DialogTrigger asChild>
                <Button variant="outline" size="sm" className="flex-1 h-10 rounded-xl font-bold bg-background/50 border-border/50 hover:bg-background">
                    <Send className="mr-2 h-4 w-4" /> Send
                </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[425px] rounded-[2rem]">
                <DialogHeader>
                    <DialogTitle className="text-2xl font-black">Send Funds</DialogTitle>
                    <DialogDescription className="font-bold italic">
                        Transfer assets to another wallet or user.
                    </DialogDescription>
                </DialogHeader>
                <div className="py-10 flex flex-col items-center text-center space-y-4">
                    <div className="p-4 rounded-full bg-muted/50">
                        <Send className="w-8 h-8 text-muted-foreground" />
                    </div>
                    <div>
                        <p className="font-bold text-lg">Feature Coming Soon</p>
                        <p className="text-muted-foreground text-sm">Peer-to-peer transfers are currently under maintenance.</p>
                    </div>
                </div>
            </DialogContent>
        </Dialog>
    );
}

export function TransferDialog() {
    const [amount, setAmount] = useState('');
    const [selectedBank, setSelectedBank] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [isOpen, setIsOpen] = useState(false);
    const [bankAccounts, setBankAccounts] = useState<any[]>([]);

    // Fetch bank accounts when dialog opens
    const handleOpenChange = async (open: boolean) => {
        setIsOpen(open);
        if (open) {
            try {
                const res = await api.get('/payment-methods');
                // Filter for bank accounts only
                const banks = res.data.filter((m: any) => m.type === 'bank_account');
                setBankAccounts(banks);
            } catch (e) {
                console.error("Failed to fetch banks", e);
            }
        }
    };

    const handleTransfer = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);
        try {
            // Mock transfer API call
            await new Promise(resolve => setTimeout(resolve, 1500));
            setIsOpen(false);
            setAmount('');
            setSelectedBank('');
            alert('Transfer initiated successfully!');
        } catch (error) {
            console.error('Transfer failed', error);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <Dialog open={isOpen} onOpenChange={handleOpenChange}>
            <DialogTrigger asChild>
                <Button className="h-14 px-8 rounded-2xl bg-white text-primary font-black shadow-xl hover:bg-white/90">
                    Transfer Funds
                </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[425px] rounded-[2rem]">
                <DialogHeader>
                    <DialogTitle className="text-2xl font-black">Transfer to Bank</DialogTitle>
                    <DialogDescription className="font-bold italic">
                        Withdraw funds to your verified bank account.
                    </DialogDescription>
                </DialogHeader>

                {bankAccounts.length === 0 ? (
                    <div className="py-8 text-center space-y-4">
                        <div className="p-4 rounded-full bg-muted/50 mx-auto w-fit">
                            <Send className="w-8 h-8 text-muted-foreground" />
                        </div>
                        <p className="text-muted-foreground font-medium">No bank accounts linked.</p>
                        <p className="text-xs text-muted-foreground">Go to Settings &gt; Payment Methods to add one.</p>
                    </div>
                ) : (
                    <form onSubmit={handleTransfer} className="space-y-6 pt-4">
                        <div className="space-y-2">
                            <label className="text-sm font-bold text-muted-foreground">Select Bank Account</label>
                            <select
                                className="flex h-12 w-full items-center justify-between rounded-xl border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                                value={selectedBank}
                                onChange={(e) => setSelectedBank(e.target.value)}
                                required
                            >
                                <option value="" disabled>Select a bank...</option>
                                {bankAccounts.map(bank => (
                                    <option key={bank.id} value={bank.id}>
                                        {bank.details.bankName} - {bank.details.accountNumber}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div className="space-y-2">
                            <label className="text-sm font-bold text-muted-foreground">Amount</label>
                            <div className="relative">
                                <span className="absolute left-3 top-1/2 -translate-y-1/2 font-bold text-muted-foreground">$</span>
                                <input
                                    type="number"
                                    className="flex h-12 w-full rounded-xl border border-input bg-background px-8 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                                    placeholder="0.00"
                                    value={amount}
                                    onChange={(e) => setAmount(e.target.value)}
                                    required
                                    min="1"
                                />
                            </div>
                        </div>

                        <Button type="submit" className="w-full h-12 rounded-xl font-bold text-lg" disabled={isLoading}>
                            {isLoading ? 'Processing...' : 'Transfer Funds'}
                        </Button>
                    </form>
                )}
            </DialogContent>
        </Dialog>
    );
}
