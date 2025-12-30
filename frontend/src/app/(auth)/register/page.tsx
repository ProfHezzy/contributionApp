'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Loader2, TrendingUp, ArrowLeft, CheckCircle2 } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import api from '@/lib/api';

const registerSchema = z.object({
    firstName: z.string().min(2, 'First name must be at least 2 characters'),
    lastName: z.string().min(2, 'Last name must be at least 2 characters'),
    email: z.string().email('Invalid email address'),
    phone: z.string().optional(),
    password: z.string()
        .min(8, 'Password must be at least 8 characters')
        .regex(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/,
            'Password must contain uppercase, lowercase, number and special character'),
    confirmPassword: z.string(),
}).refine((data) => data.password === data.confirmPassword, {
    message: "Passwords don't match",
    path: ["confirmPassword"],
});

type RegisterFormValues = z.infer<typeof registerSchema>;

export default function RegisterPage() {
    const router = useRouter();
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const {
        register,
        handleSubmit,
        formState: { errors, isValid },
    } = useForm<RegisterFormValues>({
        resolver: zodResolver(registerSchema),
        mode: 'onChange'
    });

    const onSubmit = async (data: RegisterFormValues) => {
        setIsLoading(true);
        setError(null);
        try {
            await api.post('/auth/register', {
                email: data.email,
                password: data.password,
                firstName: data.firstName,
                lastName: data.lastName,
                phone: data.phone,
            });
            router.push('/login?registered=true');
        } catch (err: any) {
            setError(err.response?.data?.message || 'Registration failed. Please try again.');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="relative flex items-center justify-center min-h-screen bg-background overflow-hidden px-4 py-12">
            {/* Background elements */}
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-full -z-10 group">
                <div className="absolute top-[10%] right-[10%] w-[40%] h-[40%] bg-primary/10 rounded-full blur-[120px] animate-pulse" />
                <div className="absolute bottom-[10%] left-[10%] w-[40%] h-[40%] bg-info/10 rounded-full blur-[120px] animate-pulse" />
            </div>

            <div className="w-full max-w-2xl space-y-8 relative z-10">
                <div className="text-center space-y-2">
                    <Link className="inline-flex items-center gap-2 mb-6 group" href="/">
                        <div className="w-10 h-10 bg-primary rounded-xl flex items-center justify-center transition-transform group-hover:scale-110">
                            <TrendingUp className="text-primary-foreground w-6 h-6" />
                        </div>
                        <span className="font-bold text-2xl tracking-tight text-foreground">
                            ContribApp
                        </span>
                    </Link>
                    <h1 className="text-3xl font-extrabold tracking-tight md:text-4xl text-foreground">Join the Network</h1>
                    <p className="text-muted-foreground font-medium text-lg">Start building your financial future today</p>
                </div>

                <div className="grid md:grid-cols-5 gap-0 shadow-2xl rounded-[2.5rem] overflow-hidden border border-border/50 glass-card">
                    {/* Left Info Panel */}
                    <div className="hidden md:flex md:col-span-2 bg-primary p-10 flex-col justify-between text-primary-foreground">
                        <div className="space-y-6">
                            <h3 className="text-2xl font-bold leading-tight">Secure & Trusted Verification</h3>
                            <div className="space-y-4">
                                {[
                                    "Institutional encryption",
                                    "Real-time monitoring",
                                    "Global compliance",
                                    "Fraud prevention"
                                ].map((item) => (
                                    <div key={item} className="flex items-center gap-3 text-sm font-bold opacity-90">
                                        <CheckCircle2 className="w-5 h-5 text-success shrink-0" />
                                        {item}
                                    </div>
                                ))}
                            </div>
                        </div>
                        <div className="p-6 bg-white/10 rounded-2xl backdrop-blur-sm">
                            <p className="text-xs font-semibold leading-relaxed opacity-80 italic">
                                "The best time to start your financial journey was yesterday. The second best time is now."
                            </p>
                        </div>
                    </div>

                    {/* Form Section */}
                    <Card className="md:col-span-3 border-0 bg-transparent shadow-none">
                        <CardHeader className="pt-10 px-8 md:px-10">
                            <CardTitle className="text-xl">Account Details</CardTitle>
                            <CardDescription className="font-semibold">Enter your professional information below.</CardDescription>
                        </CardHeader>
                        <CardContent className="px-8 md:px-10 py-6">
                            <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                        <Label htmlFor="firstName" className="font-bold ml-1">First Name</Label>
                                        <Input id="firstName" placeholder="John" className="h-12 rounded-xl bg-background/50" {...register('firstName')} />
                                        {errors.firstName && <p className="text-[10px] font-bold text-destructive px-1 translate-y-[-4px]">{errors.firstName.message}</p>}
                                    </div>
                                    <div className="space-y-2">
                                        <Label htmlFor="lastName" className="font-bold ml-1">Last Name</Label>
                                        <Input id="lastName" placeholder="Doe" className="h-12 rounded-xl bg-background/50" {...register('lastName')} />
                                        {errors.lastName && <p className="text-[10px] font-bold text-destructive px-1 translate-y-[-4px]">{errors.lastName.message}</p>}
                                    </div>
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="email" className="font-bold ml-1">Email Address</Label>
                                    <Input id="email" type="email" placeholder="john.doe@enterprise.com" className="h-12 rounded-xl bg-background/50" {...register('email')} />
                                    {errors.email && <p className="text-[10px] font-bold text-destructive px-1 translate-y-[-4px]">{errors.email.message}</p>}
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="phone" className="font-bold ml-1">Phone (optional)</Label>
                                    <Input id="phone" type="tel" placeholder="+1 (555) 000-0000" className="h-12 rounded-xl bg-background/50" {...register('phone')} />
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="password" title="Secure Password" className="font-bold ml-1">Secure Password</Label>
                                    <Input id="password" type="password" placeholder="••••••••" className="h-12 rounded-xl bg-background/50" {...register('password')} />
                                    {errors.password && <p className="text-[10px] font-bold text-destructive px-1 translate-y-[-4px]">{errors.password.message}</p>}
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="confirmPassword" title="Confirm Password" className="font-bold ml-1">Confirm Password</Label>
                                    <Input id="confirmPassword" type="password" placeholder="••••••••" className="h-12 rounded-xl bg-background/50" {...register('confirmPassword')} />
                                    {errors.confirmPassword && <p className="text-[10px] font-bold text-destructive px-1 translate-y-[-4px]">{errors.confirmPassword.message}</p>}
                                </div>

                                {error && <div className="p-3 text-sm font-bold text-destructive bg-destructive/10 rounded-xl border border-destructive/20">{error}</div>}

                                <Button type="submit" className="w-full h-12 text-md font-bold rounded-xl shadow-lg transition-all" disabled={isLoading}>
                                    {isLoading ? <Loader2 className="mr-2 h-5 w-5 animate-spin" /> : 'Create Secure Account'}
                                </Button>
                            </form>
                        </CardContent>
                        <CardFooter className="flex flex-col items-center pb-10 px-10">
                            <p className="text-sm font-medium text-muted-foreground">
                                Already have an account?{' '}
                                <Link href="/login" className="text-primary font-bold hover:underline underline-offset-4">
                                    Sign in instead
                                </Link>
                            </p>
                        </CardFooter>
                    </Card>
                </div>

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
