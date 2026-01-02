'use client';

import { useState, useEffect, Suspense } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Loader2, TrendingUp, ArrowLeft } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import api from '@/lib/api';
import { useAuthStore } from '@/store/auth.store';

const loginSchema = z.object({
    emailOrPhone: z.string().min(1, 'Email or phone is required'),
    password: z.string().min(1, 'Password is required'),
});

type LoginFormValues = z.infer<typeof loginSchema>;

function LoginContent() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const login = useAuthStore((state) => state.login);

    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [success, setSuccess] = useState<string | null>(null);

    useEffect(() => {
        if (searchParams.get('registered') === 'true') {
            setSuccess('Account created successfully. Please log in to continue.');
        }
    }, [searchParams]);

    const {
        register,
        handleSubmit,
        formState: { errors },
    } = useForm<LoginFormValues>({
        resolver: zodResolver(loginSchema),
    });

    const onSubmit = async (data: LoginFormValues) => {
        setIsLoading(true);
        setError(null);
        try {
            const response = await api.post('/auth/login', {
                emailOrPhone: data.emailOrPhone,
                password: data.password,
            });

            const { user, accessToken, refreshToken } = response.data;
            login(user, accessToken, refreshToken);

            router.push('/dashboard');
        } catch (err: any) {
            setError(err.response?.data?.message || 'Invalid credentials');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="relative flex items-center justify-center min-h-screen bg-background overflow-hidden px-4">
            {/* Background elements */}
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-full -z-10 group">
                <div className="absolute top-[20%] left-[10%] w-[30%] h-[30%] bg-primary/10 rounded-full blur-[100px] animate-pulse" />
                <div className="absolute bottom-[20%] right-[10%] w-[30%] h-[30%] bg-info/10 rounded-full blur-[100px] animate-pulse" />
            </div>

            <div className="w-full max-w-md space-y-8 relative z-10">
                <div className="text-center space-y-2">
                    <Link className="inline-flex items-center gap-2 mb-6 group" href="/">
                        <div className="w-10 h-10 bg-primary rounded-xl flex items-center justify-center transition-transform group-hover:scale-110">
                            <TrendingUp className="text-primary-foreground w-6 h-6" />
                        </div>
                        <span className="font-bold text-2xl tracking-tight text-foreground">
                            ContribApp
                        </span>
                    </Link>
                    <h1 className="text-3xl font-extrabold tracking-tight">Welcome back</h1>
                    <p className="text-muted-foreground font-medium">Continue your financial journey</p>
                </div>

                <Card className="glass-card border-border/50 shadow-2xl rounded-3xl overflow-hidden">
                    <CardHeader className="pt-8 px-8">
                        <CardTitle className="text-xl">Sign In</CardTitle>
                        <CardDescription className="font-medium">Enter your credentials to access your secure portal.</CardDescription>
                    </CardHeader>
                    <CardContent className="px-8 py-6">
                        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
                            <div className="space-y-2">
                                <Label htmlFor="emailOrPhone" className="font-bold ml-1">Email or Phone</Label>
                                <Input
                                    id="emailOrPhone"
                                    placeholder="name@example.com"
                                    className="h-12 rounded-xl bg-background/50 border-border/50 focus:ring-primary/20 transition-all"
                                    {...register('emailOrPhone')}
                                />
                                {errors.emailOrPhone && <p className="text-xs font-bold text-destructive px-1">{errors.emailOrPhone.message}</p>}
                            </div>

                            <div className="space-y-2">
                                <div className="flex justify-between items-center ml-1">
                                    <Label htmlFor="password" title="Password" className="font-bold">Password</Label>
                                    <Link href="/forgot-password" title="Forgot Password" className="text-xs font-bold text-primary hover:underline underline-offset-4">
                                        Forgot password?
                                    </Link>
                                </div>
                                <Input
                                    id="password"
                                    type="password"
                                    placeholder="••••••••"
                                    className="h-12 rounded-xl bg-background/50 border-border/50 focus:ring-primary/20 transition-all font-mono"
                                    {...register('password')}
                                />
                                {errors.password && <p className="text-xs font-bold text-destructive px-1">{errors.password.message}</p>}
                            </div>

                            {error && <div className="p-4 text-sm font-bold text-destructive bg-destructive/10 rounded-xl border border-destructive/20 animate-in fade-in slide-in-from-top-2">{error}</div>}
                            {success && <div className="p-4 text-sm font-bold text-success bg-success/10 rounded-xl border border-success/20 animate-in fade-in slide-in-from-top-2">{success}</div>}

                            <Button type="submit" className="w-full h-12 text-md font-bold rounded-xl shadow-lg shadow-primary/20 hover:scale-[1.02] active:scale-95 transition-all" disabled={isLoading}>
                                {isLoading ? (
                                    <>
                                        <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                                        Verifying...
                                    </>
                                ) : (
                                    'Sign In'
                                )}
                            </Button>
                        </form>
                    </CardContent>
                    <CardFooter className="flex flex-col items-center pb-8 px-8">
                        <div className="w-full h-[1px] bg-border/50 mb-6" />
                        <p className="text-sm font-medium text-muted-foreground">
                            Don't have an account?{' '}
                            <Link href="/register" className="text-primary font-bold hover:underline underline-offset-4">
                                Create one for free
                            </Link>
                        </p>
                    </CardFooter>
                </Card>

                <div className="text-center">
                    <Link href="/" className="inline-flex items-center gap-2 text-sm font-bold text-muted-foreground hover:text-foreground transition-colors group">
                        <ArrowLeft className="w-4 h-4 transition-transform group-hover:-translate-x-1" />
                        Back to homepage
                    </Link>
                </div>
            </div>
        </div>
    );
}

export default function LoginPage() {
    return (
        <Suspense fallback={
            <div className="min-h-screen flex items-center justify-center">
                <Loader2 className="h-10 w-10 animate-spin text-primary" />
            </div>
        }>
            <LoginContent />
        </Suspense>
    );
}
