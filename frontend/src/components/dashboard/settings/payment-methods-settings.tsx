'use client';

import { useState, useEffect } from 'react';
import { CreditCard, Plus, Trash2, Landmark, CheckCircle2, Shield } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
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
import { Loader2 } from 'lucide-react';

export function PaymentMethodsSettings() {
    const [methods, setMethods] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isAdding, setIsAdding] = useState(false);

    // Add Card State
    const [cardOpen, setCardOpen] = useState(false);
    const [cardNumber, setCardNumber] = useState('');
    const [expiry, setExpiry] = useState('');
    const [cvc, setCvc] = useState('');

    // Add Bank State
    const [bankOpen, setBankOpen] = useState(false);
    const [accountNumber, setAccountNumber] = useState('');
    const [bankName, setBankName] = useState('');

    const fetchMethods = async () => {
        setIsLoading(true);
        try {
            const response = await api.get('/payment-methods');
            setMethods(response.data);
        } catch (error) {
            console.error('Failed to fetch payment methods', error);
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        fetchMethods();
    }, []);

    const handleDelete = async (id: string, e: React.MouseEvent) => {
        e.stopPropagation();
        if (!confirm('Are you sure you want to remove this payment method?')) return;

        try {
            await api.delete(`/payment-methods/${id}`);
            fetchMethods();
        } catch (error) {
            console.error('Failed to delete payment method', error);
        }
    };

    const handleAddCard = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsAdding(true);
        try {
            // Simulate adding a card
            await api.post('/payment-methods', {
                type: 'card',
                provider: 'stripe',
                details: {
                    brand: 'visa', // Mock brand
                    last4: cardNumber.slice(-4),
                },
                lastFour: cardNumber.slice(-4),
                expiryDate: new Date('2025-12-31'), // Mock expiry
                isDefault: methods.length === 0,
            });
            setCardOpen(false);
            setCardNumber('');
            setExpiry('');
            setCvc('');
            fetchMethods();
        } catch (error) {
            console.error('Failed to add card', error);
        } finally {
            setIsAdding(false);
        }
    };

    const handleAddBank = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsAdding(true);
        try {
            await api.post('/payment-methods', {
                type: 'bank_account',
                provider: 'plaid', // or flutterwave
                details: {
                    bankName: bankName,
                    accountNumber: accountNumber,
                    accountName: 'Test User' // Mock
                },
                lastFour: accountNumber.slice(-4),
                isDefault: methods.length === 0,
            });
            setBankOpen(false);
            setBankName('');
            setAccountNumber('');
            fetchMethods();
        } catch (error) {
            console.error('Failed to add bank account', error);
        } finally {
            setIsAdding(false);
        }
    };

    return (
        <div className="grid gap-8 lg:grid-cols-3">
            <Card className="lg:col-span-2 rounded-[2.5rem] border-border/50 shadow-xl glass-card overflow-hidden">
                <CardHeader className="p-8 border-b border-border/40 flex flex-row items-center justify-between">
                    <div>
                        <CardTitle className="text-2xl font-black">Payment Methods</CardTitle>
                        <CardDescription className="font-bold">Manage your cards and bank accounts.</CardDescription>
                    </div>
                    <div className="flex gap-2">
                        <Dialog open={cardOpen} onOpenChange={setCardOpen}>
                            <DialogTrigger asChild>
                                <Button size="sm" className="rounded-xl font-bold">
                                    <Plus className="w-4 h-4 mr-2" /> Add Card
                                </Button>
                            </DialogTrigger>
                            <DialogContent className="rounded-2xl">
                                <DialogHeader>
                                    <DialogTitle>Add New Card</DialogTitle>
                                    <DialogDescription>Enter your card details securely.</DialogDescription>
                                </DialogHeader>
                                <form onSubmit={handleAddCard} className="space-y-4 py-4">
                                    <div className="space-y-2">
                                        <Label>Card Number</Label>
                                        <Input placeholder="0000 0000 0000 0000" value={cardNumber} onChange={e => setCardNumber(e.target.value)} required minLength={16} maxLength={19} />
                                    </div>
                                    <div className="grid grid-cols-2 gap-4">
                                        <div className="space-y-2">
                                            <Label>Expiry Date</Label>
                                            <Input placeholder="MM/YY" value={expiry} onChange={e => setExpiry(e.target.value)} required />
                                        </div>
                                        <div className="space-y-2">
                                            <Label>CVC</Label>
                                            <Input placeholder="123" value={cvc} onChange={e => setCvc(e.target.value)} required maxLength={4} />
                                        </div>
                                    </div>
                                    <Button type="submit" className="w-full font-bold" disabled={isAdding}>
                                        {isAdding ? <Loader2 className="animate-spin" /> : 'Save Card'}
                                    </Button>
                                </form>
                            </DialogContent>
                        </Dialog>

                        <Dialog open={bankOpen} onOpenChange={setBankOpen}>
                            <DialogTrigger asChild>
                                <Button size="sm" variant="outline" className="rounded-xl font-bold">
                                    <Plus className="w-4 h-4 mr-2" /> Add Bank
                                </Button>
                            </DialogTrigger>
                            <DialogContent className="rounded-2xl">
                                <DialogHeader>
                                    <DialogTitle>Link Bank Account</DialogTitle>
                                    <DialogDescription>Connect your bank for direct transfers.</DialogDescription>
                                </DialogHeader>
                                <form onSubmit={handleAddBank} className="space-y-4 py-4">
                                    <div className="space-y-2">
                                        <Label>Bank Name</Label>
                                        <Select onValueChange={setBankName} required>
                                            <SelectTrigger>
                                                <SelectValue placeholder="Select your bank" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="GTBank">GTBank</SelectItem>
                                                <SelectItem value="Zenith Bank">Zenith Bank</SelectItem>
                                                <SelectItem value="First Bank">First Bank</SelectItem>
                                                <SelectItem value="Access Bank">Access Bank</SelectItem>
                                                <SelectItem value="UBA">UBA</SelectItem>
                                            </SelectContent>
                                        </Select>
                                    </div>
                                    <div className="space-y-2">
                                        <Label>Account Number</Label>
                                        <Input placeholder="0123456789" value={accountNumber} onChange={e => setAccountNumber(e.target.value)} required minLength={10} maxLength={10} />
                                    </div>
                                    <Button type="submit" className="w-full font-bold" disabled={isAdding}>
                                        {isAdding ? <Loader2 className="animate-spin" /> : 'Link Account'}
                                    </Button>
                                </form>
                            </DialogContent>
                        </Dialog>
                    </div>
                </CardHeader>
                <CardContent className="p-8">
                    {isLoading ? (
                        <div className="flex justify-center p-8"><Loader2 className="animate-spin text-primary" /></div>
                    ) : methods.length === 0 ? (
                        <div className="text-center py-10 text-muted-foreground font-medium">
                            No payment methods saved. Add one to get started.
                        </div>
                    ) : (
                        <div className="space-y-4">
                            {methods.map((method) => (
                                <div key={method.id} className="flex items-center justify-between p-4 rounded-2xl bg-muted/20 border border-border/40 hover:border-primary/20 transition-all group">
                                    <div className="flex items-center gap-4">
                                        <div className="w-12 h-12 rounded-xl bg-background flex items-center justify-center shadow-sm text-primary">
                                            {method.type === 'card' ? <CreditCard className="w-6 h-6" /> : <Landmark className="w-6 h-6" />}
                                        </div>
                                        <div>
                                            <div className="flex items-center gap-2">
                                                <p className="font-black text-foreground uppercase tracking-tight">
                                                    {method.type === 'card' ? method.details.brand : method.details.bankName}
                                                </p>
                                                {method.isDefault && <Badge variant="secondary" className="text-[10px] h-5">Default</Badge>}
                                            </div>
                                            <p className="text-sm font-medium text-muted-foreground">
                                                {method.type === 'card' ? `**** **** **** ${method.lastFour}` : `Account: ${method.details.accountNumber}`}
                                            </p>
                                        </div>
                                    </div>
                                    <Button variant="ghost" size="icon" className="text-destructive hover:bg-destructive/10 hover:text-destructive rounded-xl opacity-0 group-hover:opacity-100 transition-opacity" onClick={(e) => handleDelete(method.id, e)}>
                                        <Trash2 className="w-4 h-4" />
                                    </Button>
                                </div>
                            ))}
                        </div>
                    )}
                </CardContent>
            </Card>

            <div className="space-y-8">
                <Card className="rounded-[2.5rem] bg-gradient-to-br from-indigo-600 to-violet-600 text-white p-8 relative overflow-hidden shadow-2xl border-0">
                    <div className="relative z-10 space-y-4">
                        <div className="w-12 h-12 bg-white/20 rounded-2xl flex items-center justify-center backdrop-blur-sm">
                            <Shield className="w-6 h-6 text-white" />
                        </div>
                        <h4 className="text-xl font-black tracking-tight">Bank-Grade Security</h4>
                        <p className="text-white/80 font-bold text-sm leading-relaxed">
                            Your financial data is encrypted with military-grade 256-bit protocols. We never store raw card details.
                        </p>
                    </div>
                </Card>
            </div>
        </div>
    );
}
