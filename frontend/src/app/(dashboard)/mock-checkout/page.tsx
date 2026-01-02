'use client';

import { useSearchParams, useRouter } from 'next/navigation';
import { useState, Suspense } from 'react';
import { ShieldCheck, CreditCard, Loader2, CheckCircle2, AlertCircle, ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import api from '@/lib/api';

function MockCheckoutContent() {
    const searchParams = useSearchParams();
    const router = useRouter();
    const amount = searchParams.get('amount');
    const reference = searchParams.get('ref');
    const saveCard = searchParams.get('save_card') === 'true';

    const [isLoading, setIsLoading] = useState(false);
    const [status, setStatus] = useState<'idle' | 'success' | 'failed'>('idle');
    const [errorMessage, setErrorMessage] = useState<string | null>(null);

    const handleVerify = async () => {
        if (!reference) return;

        setIsLoading(true);
        try {
            // Call the backend verification endpoint
            const response = await api.get(`/payments/verify/${reference}`);

            if (response.data.status === 'success') {
                setStatus('success');
                // Redirect back to wallets after 2 seconds
                setTimeout(() => {
                    router.push('/dashboard/wallets');
                }, 2000);
            } else {
                setStatus('failed');
                setErrorMessage(response.data.message || 'Verification failed');
            }
        } catch (error: any) {
            console.error('Verification error:', error);
            setStatus('failed');
            setErrorMessage(error.response?.data?.message || 'Something went wrong during verification.');
        } finally {
            setIsLoading(false);
        }
    };

    if (!amount || !reference) {
        return (
            <div className="flex flex-col items-center justify-center min-h-screen p-4 text-center space-y-4">
                <AlertCircle className="w-16 h-16 text-warning" />
                <h1 className="text-2xl font-black">Invalid Session</h1>
                <p className="text-muted-foreground">This checkout session is missing required parameters.</p>
                <Button onClick={() => router.push('/dashboard/wallets')}>Return to Wallets</Button>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-muted/30 flex items-center justify-center p-4">
            <Card className="max-w-md w-full rounded-[2.5rem] border-0 shadow-2xl overflow-hidden">
                <CardHeader className="bg-primary text-primary-foreground p-8">
                    <div className="flex justify-between items-center mb-4">
                        <div className="px-3 py-1 bg-white/20 rounded-full text-[10px] font-black uppercase tracking-widest flex items-center gap-1">
                            <ShieldCheck className="w-3 h-3" /> Sandbox Mode
                        </div>
                        <Button variant="ghost" size="sm" className="text-primary-foreground hover:bg-white/10" onClick={() => router.back()}>
                            <ArrowLeft className="w-4 h-4 mr-2" /> Back
                        </Button>
                    </div>
                    <CardTitle className="text-3xl font-black tracking-tight">Mock Checkout</CardTitle>
                    <CardDescription className="text-primary-foreground/80 font-bold">
                        Simulating institutional payment gateway.
                    </CardDescription>
                </CardHeader>

                <CardContent className="p-8 space-y-8">
                    <div className="text-center space-y-2">
                        <p className="text-sm font-bold text-muted-foreground uppercase tracking-widest">Amount Due</p>
                        <h2 className="text-4xl font-black text-foreground">
                            {new Intl.NumberFormat('en-NG', { style: 'currency', currency: 'NGN' }).format(Number(amount))}
                        </h2>
                        <p className="text-[10px] font-mono text-muted-foreground bg-muted p-2 rounded-lg">
                            Ref: {reference}
                        </p>
                    </div>

                    <div className="space-y-4">
                        <div className="p-6 rounded-3xl border-2 border-primary/20 bg-primary/5 flex items-center gap-4">
                            <div className="w-12 h-12 rounded-2xl bg-primary/10 text-primary flex items-center justify-center">
                                <CreditCard className="w-6 h-6" />
                            </div>
                            <div className="flex-1">
                                <p className="font-black">Mock Institutional Card</p>
                                <p className="text-xs font-bold text-muted-foreground">**** **** **** 4242</p>
                            </div>
                            {saveCard && (
                                <div className="px-2 py-1 rounded-md bg-info/10 text-info text-[10px] font-bold uppercase tracking-widest border border-info/20">
                                    Saving
                                </div>
                            )}
                        </div>
                    </div>

                    {status === 'success' && (
                        <div className="p-6 rounded-3xl bg-success/10 border-2 border-success/20 text-success flex items-center gap-4 animate-in zoom-in-95">
                            <CheckCircle2 className="w-8 h-8 shrink-0" />
                            <div className="space-y-1">
                                <p className="font-black text-lg">Payment Successful</p>
                                <p className="text-xs font-bold">Your ledger is being synchronized...</p>
                            </div>
                        </div>
                    )}

                    {status === 'failed' && (
                        <div className="p-6 rounded-3xl bg-destructive/10 border-2 border-destructive/20 text-destructive flex items-center gap-4 animate-in zoom-in-95">
                            <AlertCircle className="w-8 h-8 shrink-0" />
                            <div className="space-y-1">
                                <p className="font-black text-lg">Simulated Failure</p>
                                <p className="text-xs font-bold">{errorMessage}</p>
                            </div>
                        </div>
                    )}
                </CardContent>

                <CardFooter className="p-8 pt-0">
                    {status === 'idle' ? (
                        <Button
                            className="w-full h-16 rounded-[2rem] font-black text-xl shadow-xl shadow-primary/20 hover:scale-[1.02] active:scale-95 transition-all"
                            onClick={handleVerify}
                            disabled={isLoading}
                        >
                            {isLoading ? (
                                <>
                                    <Loader2 className="mr-3 h-6 w-6 animate-spin" />
                                    Verifying...
                                </>
                            ) : (
                                "Confirm Payment Simulation"
                            )}
                        </Button>
                    ) : (
                        <Button variant="outline" className="w-full h-16 rounded-[2rem] font-black text-lg" onClick={() => router.push('/dashboard/wallets')}>
                            Return to Portfolio
                        </Button>
                    )}
                </CardFooter>
            </Card>
        </div>
    );
}

export default function MockCheckoutPage() {
    return (
        <Suspense fallback={
            <div className="min-h-screen flex items-center justify-center">
                <Loader2 className="h-12 w-12 animate-spin text-primary" />
            </div>
        }>
            <MockCheckoutContent />
        </Suspense>
    );
}
