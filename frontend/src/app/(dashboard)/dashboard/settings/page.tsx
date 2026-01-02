'use client';

import { useEffect, useState, useRef } from 'react';
import { useAuthStore } from "@/store/auth.store";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { PaymentMethodsSettings } from '@/components/dashboard/settings/payment-methods-settings';
import { User, Shield, Bell, Phone, Mail, Lock, CheckCircle2, AlertCircle, Loader2, Camera, CreditCard } from "lucide-react";
import { cn } from "@/lib/utils";
import api, { BACKEND_URL } from '@/lib/api';

export default function SettingsPage() {
    const { user, setUser } = useAuthStore();
    const [isSaving, setIsSaving] = useState(false);
    const [isLoading, setIsLoading] = useState(true);
    const [profile, setProfile] = useState({
        firstName: '',
        lastName: '',
        phone: '',
        email: '',
        avatarUrl: ''
    });
    const fileInputRef = useRef<HTMLInputElement>(null);

    const fetchProfile = async () => {
        setIsLoading(true);
        try {
            console.log('[DEBUG] Fetching profile...');
            const response = await api.get('/users/me');
            const data = response.data;
            setProfile({
                firstName: data.profile?.firstName || '',
                lastName: data.profile?.lastName || '',
                phone: data.phone || '',
                email: data.email || '',
                avatarUrl: data.profile?.avatarUrl || ''
            });
            setUser(data); // Sync store
        } catch (error) {
            console.error('Failed to fetch profile', error);
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        fetchProfile();
    }, []);

    const handleSaveProfile = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsSaving(true);
        try {
            const response = await api.patch('/users/profile', {
                firstName: profile.firstName,
                lastName: profile.lastName,
                phone: profile.phone
            });
            setUser(response.data);
            alert('Profile updated successfully');
        } catch (error) {
            console.error('Failed to update profile', error);
            alert('Failed to update profile');
        } finally {
            setIsSaving(false);
        }
    };

    const handleAvatarUpload = async (file: File) => {
        setIsSaving(true);
        const formData = new FormData();
        formData.append('file', file);

        try {
            console.log('[DEBUG] Uploading avatar...', file.name);
            const response = await api.post('/users/avatar', formData, {
                headers: {
                    'Content-Type': 'multipart/form-data',
                },
            });
            console.log('[DEBUG] Upload response:', response.data);
            setUser(response.data);
            setProfile(prev => ({
                ...prev,
                avatarUrl: response.data.profile?.avatarUrl
            }));
            alert('Avatar updated successfully');
        } catch (error: any) {
            console.error('Failed to upload avatar');
            if (error.response) {
                console.error('Status:', error.response.status);
                console.error('Data:', error.response.data);
            } else {
                console.error('Message:', error.message);
            }
            alert('Failed to upload avatar');
        } finally {
            setIsSaving(false);
        }
    };

    if (isLoading) {
        return (
            <div className="flex flex-col items-center justify-center h-[60vh] gap-4">
                <Loader2 className="h-12 w-12 animate-spin text-primary" />
                <p className="font-bold text-muted-foreground animate-pulse">Synchronizing Identity Protocols...</p>
            </div>
        );
    }

    return (
        <div className="space-y-10 pb-10">
            {/* Header */}
            <div className="space-y-2 px-2">
                <div className="flex items-center gap-2 text-primary font-bold text-sm uppercase tracking-[0.2em]">
                    <Shield className="w-4 h-4" />
                    Security & Identity
                </div>
                <h2 className="text-4xl font-black tracking-tight text-foreground">Account Settings <span className="text-primary/50">.</span></h2>
                <p className="text-muted-foreground font-medium text-lg">Manage your institutional profile and security protocols.</p>
            </div>

            <Tabs defaultValue="profile" className="space-y-8">
                <TabsList className="bg-muted/50 p-1.5 rounded-2xl border border-border/40 w-full sm:w-auto h-auto flex overflow-x-auto no-scrollbar">
                    <TabsTrigger value="profile" className="rounded-xl px-6 py-2.5 font-bold data-[state=active]:bg-card data-[state=active]:shadow-lg transition-all">
                        <User className="w-4 h-4 mr-2" /> Profile
                    </TabsTrigger>
                    <TabsTrigger value="payment_methods" className="rounded-xl px-6 py-2.5 font-bold data-[state=active]:bg-card data-[state=active]:shadow-lg transition-all">
                        <CreditCard className="w-4 h-4 mr-2" /> Payment Methods
                    </TabsTrigger>
                    <TabsTrigger value="security" className="rounded-xl px-6 py-2.5 font-bold data-[state=active]:bg-card data-[state=active]:shadow-lg transition-all">
                        <Lock className="w-4 h-4 mr-2" /> Security
                    </TabsTrigger>
                    <TabsTrigger value="notifications" className="rounded-xl px-6 py-2.5 font-bold data-[state=active]:bg-card data-[state=active]:shadow-lg transition-all">
                        <Bell className="w-4 h-4 mr-2" /> Notifications
                    </TabsTrigger>
                </TabsList>

                <TabsContent value="profile" className="animate-in fade-in slide-in-from-bottom-2 duration-300">
                    <div className="grid gap-8 lg:grid-cols-3">
                        <Card className="lg:col-span-2 rounded-[2.5rem] border-border/50 shadow-xl glass-card overflow-hidden">
                            <CardHeader className="p-8 border-b border-border/40">
                                <CardTitle className="text-2xl font-black">Personal Information</CardTitle>
                                <CardDescription className="font-bold">Update your identity and contact details.</CardDescription>
                            </CardHeader>
                            <CardContent className="p-8">
                                <form onSubmit={handleSaveProfile} className="space-y-8">
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                        <div className="space-y-3">
                                            <Label className="text-xs font-black uppercase tracking-widest text-muted-foreground px-1">First Name</Label>
                                            <Input
                                                value={profile.firstName}
                                                onChange={e => setProfile({ ...profile, firstName: e.target.value })}
                                                className="h-14 rounded-2xl bg-background/50 border-border/50 font-bold focus:ring-2 focus:ring-primary/20 transition-all text-lg"
                                            />
                                        </div>
                                        <div className="space-y-3">
                                            <Label className="text-xs font-black uppercase tracking-widest text-muted-foreground px-1">Last Name</Label>
                                            <Input
                                                value={profile.lastName}
                                                onChange={e => setProfile({ ...profile, lastName: e.target.value })}
                                                className="h-14 rounded-2xl bg-background/50 border-border/50 font-bold focus:ring-2 focus:ring-primary/20 transition-all text-lg"
                                            />
                                        </div>
                                        <div className="space-y-3">
                                            <Label className="text-xs font-black uppercase tracking-widest text-muted-foreground px-1">Email Address</Label>
                                            <div className="relative">
                                                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                                                <Input value={profile.email} disabled className="h-14 pl-12 rounded-2xl bg-muted/30 border-border/40 font-bold text-muted-foreground text-lg cursor-not-allowed" />
                                            </div>
                                        </div>
                                        <div className="space-y-3">
                                            <Label className="text-xs font-black uppercase tracking-widest text-muted-foreground px-1">Phone Number</Label>
                                            <div className="relative">
                                                <Phone className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                                                <Input
                                                    value={profile.phone}
                                                    onChange={e => setProfile({ ...profile, phone: e.target.value })}
                                                    className="h-14 pl-12 rounded-2xl bg-background/50 border-border/50 font-bold focus:ring-2 focus:ring-primary/20 transition-all text-lg"
                                                />
                                            </div>
                                        </div>
                                    </div>
                                    <div className="pt-4">
                                        <Button type="submit" disabled={isSaving} className="h-14 px-10 rounded-2xl font-black text-lg bg-primary shadow-xl shadow-primary/20 hover:scale-[1.02] transition-all">
                                            {isSaving ? (
                                                <>
                                                    <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                                                    Synchronizing...
                                                </>
                                            ) : (
                                                "Save Changes"
                                            )}
                                        </Button>
                                    </div>
                                </form>
                            </CardContent>
                        </Card>

                        <div className="space-y-8">
                            <Card className="rounded-[2.5rem] border-border/50 shadow-xl glass-card overflow-hidden p-8 text-center space-y-6">
                                <input
                                    type="file"
                                    ref={fileInputRef}
                                    className="hidden"
                                    accept="image/*"
                                    onChange={(e) => {
                                        const file = e.target.files?.[0];
                                        if (file) handleAvatarUpload(file);
                                    }}
                                />
                                <div
                                    className="relative inline-block mx-auto group cursor-pointer"
                                    onClick={() => fileInputRef.current?.click()}
                                >
                                    <Avatar className="w-32 h-32 rounded-[2.5rem] bg-primary/10 border-4 border-background group-hover:scale-105 transition-all shadow-xl overflow-hidden">
                                        {profile.avatarUrl ? (
                                            <AvatarImage
                                                src={`${BACKEND_URL}${profile.avatarUrl}?t=${Date.now()}`}
                                                alt={profile.firstName}
                                                className="object-cover"
                                            />
                                        ) : null}
                                        <AvatarFallback className="text-primary font-black text-5xl bg-primary/5">
                                            {profile.firstName?.[0] || "U"}
                                        </AvatarFallback>
                                    </Avatar>
                                    <div className="absolute -bottom-2 -right-2 w-10 h-10 bg-primary text-white rounded-2xl border-4 border-background flex items-center justify-center shadow-lg group-hover:rotate-12 transition-all">
                                        <Camera className="w-5 h-5" />
                                    </div>
                                    <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 rounded-[2.5rem] transition-opacity flex items-center justify-center">
                                        <Camera className="text-white w-8 h-8" />
                                    </div>
                                </div>
                                <div className="space-y-1">
                                    <h3 className="text-2xl font-black text-foreground">{profile.firstName} {profile.lastName}</h3>
                                    <p className="text-sm font-bold text-muted-foreground uppercase tracking-widest">Enterprise Member</p>
                                </div>
                                <Button
                                    variant="outline"
                                    className="w-full h-12 rounded-xl font-bold border-2"
                                    onClick={() => fileInputRef.current?.click()}
                                    disabled={isSaving}
                                >
                                    {isSaving ? "Uploading..." : "Change Avatar"}
                                </Button>
                            </Card>

                            <Card className="rounded-[2.5rem] bg-indigo-600 text-white p-8 relative overflow-hidden group border-0 shadow-2xl">
                                <div className="relative z-10 space-y-4">
                                    <div className="w-12 h-12 bg-white/20 rounded-2xl flex items-center justify-center">
                                        <CheckCircle2 className="w-6 h-6 text-white" />
                                    </div>
                                    <h4 className="text-xl font-black tracking-tight">{user?.emailVerified ? 'Identity Verified' : 'Compliance Pending'}</h4>
                                    <p className="text-white/70 font-bold text-sm">Your account status reflects institutional trust levels. Ensure your dossier is accurate for maximum yield.</p>
                                </div>
                                <div className="absolute top-[-20%] right-[-20%] w-40 h-40 bg-white/10 rounded-full blur-3xl" />
                            </Card>
                        </div>
                    </div>
                </TabsContent>

                <TabsContent value="payment_methods" className="animate-in fade-in slide-in-from-bottom-2 duration-300">
                    <PaymentMethodsSettings />
                </TabsContent>

                <TabsContent value="security" className="animate-in fade-in slide-in-from-bottom-2 duration-300">
                    <Card className="rounded-[2.5rem] border-border/50 shadow-xl glass-card overflow-hidden">
                        <CardHeader className="p-8 border-b border-border/40">
                            <CardTitle className="text-2xl font-black">Auth Credentials</CardTitle>
                            <CardDescription className="font-bold">Secure your access with strong authentication.</CardDescription>
                        </CardHeader>
                        <CardContent className="p-8 space-y-10">
                            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 p-8 rounded-[2rem] bg-muted/30 border border-border/40 group hover:border-primary/30 transition-all">
                                <div className="flex items-center gap-6">
                                    <div className="w-14 h-14 bg-card rounded-2xl border border-border/50 flex items-center justify-center shadow-sm group-hover:scale-110 transition-transform">
                                        <Mail className="w-6 h-6 text-foreground" />
                                    </div>
                                    <div>
                                        <h4 className="text-lg font-black text-foreground">Recovery Email</h4>
                                        <p className="text-sm font-bold text-muted-foreground italic">Linked to: {profile.email}</p>
                                    </div>
                                </div>
                                <Button variant="outline" className="h-12 px-6 rounded-xl font-bold border-2">Change Email</Button>
                            </div>

                            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 p-8 rounded-[2rem] bg-muted/30 border border-border/40 group hover:border-primary/30 transition-all">
                                <div className="flex items-center gap-6">
                                    <div className="w-14 h-14 bg-card rounded-2xl border border-border/50 flex items-center justify-center shadow-sm group-hover:scale-110 transition-transform">
                                        <Lock className="w-6 h-6 text-foreground" />
                                    </div>
                                    <div>
                                        <h4 className="text-lg font-black text-foreground">Access Password</h4>
                                        <p className="text-sm font-bold text-muted-foreground italic">Last changed: 3 months ago</p>
                                    </div>
                                </div>
                                <Button variant="outline" className="h-12 px-6 rounded-xl font-bold border-2">Update Password</Button>
                            </div>

                            <div className={cn(
                                "flex flex-col md:flex-row md:items-center justify-between gap-6 p-8 rounded-[2rem] border transition-all",
                                user?.phoneVerified ? "bg-success/5 border-success/20 group hover:border-success/40" : "bg-warning/5 border-warning/20 group hover:border-warning/40"
                            )}>
                                <div className="flex items-center gap-6">
                                    <div className={cn(
                                        "w-14 h-14 rounded-2xl flex items-center justify-center shadow-sm group-hover:scale-110 transition-transform",
                                        user?.phoneVerified ? "bg-success/10 text-success" : "bg-warning/10 text-warning"
                                    )}>
                                        <Shield className="w-6 h-6" />
                                    </div>
                                    <div>
                                        <h4 className={cn("text-lg font-black", user?.phoneVerified ? "text-success" : "text-warning")}>Security Status</h4>
                                        <p className={cn("text-sm font-bold italic", user?.phoneVerified ? "text-success/60" : "text-warning/60")}>
                                            {user?.phoneVerified ? 'Two-Factor Auth Active' : 'Enhance your security level'}
                                        </p>
                                    </div>
                                </div>
                                <div className={cn(
                                    "flex items-center gap-2 font-black px-4 py-2 rounded-xl",
                                    user?.phoneVerified ? "text-success bg-success/10" : "text-warning bg-warning/10"
                                )}>
                                    {user?.phoneVerified ? <CheckCircle2 className="w-4 h-4" /> : <AlertCircle className="w-4 h-4" />}
                                    {user?.phoneVerified ? 'Enabled' : 'Warning'}
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                </TabsContent>

                <TabsContent value="notifications" className="animate-in fade-in slide-in-from-bottom-2 duration-300">
                    <Card className="rounded-[2.5rem] border-border/50 shadow-xl glass-card overflow-hidden">
                        <CardHeader className="p-8 border-b border-border/40">
                            <CardTitle className="text-2xl font-black">Preferences</CardTitle>
                            <CardDescription className="font-bold">Control how you stay updated with your capital circles.</CardDescription>
                        </CardHeader>
                        <CardContent className="p-8 space-y-6">
                            <div className="space-y-4">
                                <h4 className="text-xs font-black uppercase tracking-widest text-muted-foreground px-2">Communication Channels</h4>
                                <div className="grid gap-4">
                                    {[
                                        { title: "Push Notifications", desc: "Real-time alerts on your mobile & web devices.", active: true },
                                        { title: "Email Reports", desc: "Detailed weekly and monthly financial summaries.", active: true },
                                        { title: "SMS Alerts", desc: "Critical security and payout notifications via SMS.", active: false },
                                    ].map((item, i) => (
                                        <div key={i} className="flex items-center justify-between p-6 rounded-2xl bg-muted/20 border border-border/40 hover:border-primary/20 transition-all group">
                                            <div className="space-y-1">
                                                <h5 className="font-black text-foreground">{item.title}</h5>
                                                <p className="text-xs font-bold text-muted-foreground italic">{item.desc}</p>
                                            </div>
                                            <div className={cn(
                                                "w-12 h-6 rounded-full relative transition-colors cursor-pointer",
                                                item.active ? "bg-primary" : "bg-muted-foreground/30"
                                            )}>
                                                <div className={cn(
                                                    "absolute top-1 w-4 h-4 bg-white rounded-full transition-all shadow-sm",
                                                    item.active ? "right-1" : "left-1"
                                                )} />
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            <div className="pt-8">
                                <Card className="p-6 bg-warning/5 border border-warning/20 rounded-2xl flex items-center gap-4">
                                    <AlertCircle className="w-6 h-6 text-warning shrink-0" />
                                    <div className="text-sm font-bold text-warning/80 italic">
                                        Disabling critical SMS alerts may delay notification of urgent security incidents or payout failures.
                                    </div>
                                </Card>
                            </div>
                        </CardContent>
                    </Card>
                </TabsContent>
            </Tabs>
        </div>
    );
}
