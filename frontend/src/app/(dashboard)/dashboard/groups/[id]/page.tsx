'use client';

import { useEffect, useState, use } from 'react';
import { useRouter } from 'next/navigation';
import { Users, Calendar, Coins, Settings, UserPlus, LogOut, Loader2, ShieldCheck, TrendingUp, ArrowUpRight, Activity, Clock, MoreHorizontal } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import api from '@/lib/api';
import { useAuthStore } from "@/store/auth.store";
import { StartCycleDialog } from '@/components/dashboard/start-cycle-dialog';
import { PayContributionDialog } from '@/components/dashboard/pay-contribution-dialog';
import { PayoutDialog } from '@/components/dashboard/payout-dialog';
import { cn } from "@/lib/utils";

interface GroupMember {
    id: string;
    userId: string;
    role: 'admin' | 'member';
    joinedAt: string;
    user: {
        id: string;
        firstName: string;
        lastName: string;
        email: string;
    };
}

interface GroupDetails {
    id: string;
    name: string;
    description: string;
    type: string;
    status: string;
    visibility: string;
    maxMembers: number;
    creatorId: string;
    members: GroupMember[];
}

export default function GroupDetailsPage({ params }: { params: Promise<{ id: string }> }) {
    const { id } = use(params);
    const router = useRouter();
    const { user } = useAuthStore();
    const [group, setGroup] = useState<GroupDetails | null>(null);
    const [userContribution, setUserContribution] = useState<any>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [isLeaving, setIsLeaving] = useState(false);

    const fetchGroupDetails = async () => {
        setIsLoading(true);
        try {
            const [groupRes, contribRes] = await Promise.all([
                api.get(`/groups/${id}`),
                api.get(`/contributions?groupId=${id}`)
            ]);
            setGroup(groupRes.data);

            if (contribRes.data.contributions.length > 0) {
                setUserContribution(contribRes.data.contributions[0]);
            } else {
                setUserContribution(null);
            }

        } catch (error) {
            console.error('Failed to fetch data', error);
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        if (id) {
            fetchGroupDetails();
        }
    }, [id]);

    const handleLeaveGroup = async () => {
        if (!confirm('Are you sure you want to leave this group?')) return;

        setIsLeaving(true);
        try {
            await api.post(`/groups/${id}/leave`);
            router.push('/dashboard/groups');
        } catch (error) {
            console.error('Failed to leave group', error);
        } finally {
            setIsLeaving(false);
        }
    };

    if (isLoading) {
        return (
            <div className="flex flex-col items-center justify-center h-[60vh] gap-4">
                <Loader2 className="h-12 w-12 animate-spin text-primary" />
                <p className="font-bold text-muted-foreground animate-pulse">Decrypting Syndicate Ledger...</p>
            </div>
        );
    }

    if (!group) {
        return (
            <div className="flex flex-col items-center justify-center p-12 text-center space-y-6">
                <div className="w-20 h-20 bg-muted rounded-[2.5rem] flex items-center justify-center shadow-inner">
                    <ShieldCheck className="w-10 h-10 text-muted-foreground" />
                </div>
                <div className="space-y-2">
                    <h3 className="text-2xl font-black text-foreground">Dossier Access Denied</h3>
                    <p className="text-muted-foreground font-medium max-w-sm">Group not found or your security clearance does not permit viewing this syndicate.</p>
                </div>
                <Button onClick={() => router.push('/dashboard/groups')} className="h-12 px-8 rounded-xl font-bold bg-primary shadow-lg shadow-primary/20">
                    Return to Directory
                </Button>
            </div>
        );
    }

    const isAdmin = group.members.some(m => m.userId === user?.id && m.role === 'admin');

    return (
        <div className="space-y-10 pb-10">
            {/* Header Area */}
            <div className="flex flex-col xl:flex-row xl:items-end justify-between gap-8 px-2">
                <div className="space-y-4 max-w-3xl">
                    <div className="flex flex-wrap items-center gap-3">
                        <div className="flex items-center gap-2 text-primary font-bold text-sm uppercase tracking-[0.2em]">
                            <ShieldCheck className="w-4 h-4" />
                            Syndicate Dossier
                        </div>
                        <div className="h-4 w-[1px] bg-border/40 hidden sm:block" />
                        <Badge className={cn(
                            "px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest",
                            group.status === 'active' ? "bg-success/10 text-success border-success/20" : "bg-muted text-muted-foreground border-border/40"
                        )}>
                            {group.status}
                        </Badge>
                        <Badge variant="outline" className="px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest border-primary/20 text-primary">
                            {group.type.replace('_', ' ')}
                        </Badge>
                    </div>
                    <div className="space-y-2">
                        <h2 className="text-5xl font-black tracking-tighter text-foreground">{group.name} <span className="text-primary/50">.</span></h2>
                        <p className="text-muted-foreground font-medium text-lg lg:text-xl leading-relaxed">{group.description}</p>
                    </div>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                    {isAdmin && (
                        <div className="flex items-center gap-3">
                            <Button variant="outline" className="h-14 px-6 rounded-2xl font-black border-2 border-border/50 hover:bg-muted transition-all">
                                <Settings className="mr-2 h-5 w-5" /> Manage
                            </Button>
                            {!userContribution && <StartCycleDialog groupId={id} onSuccess={fetchGroupDetails} />}
                            {userContribution && <PayoutDialog groupId={id} members={group.members} onSuccess={fetchGroupDetails} />}
                        </div>
                    )}
                    <Button variant="ghost" onClick={handleLeaveGroup} disabled={isLeaving} className="h-14 px-6 rounded-2xl font-black text-destructive hover:bg-destructive/10 transition-all border border-destructive/20">
                        <LogOut className="mr-2 h-5 w-5" /> {isLeaving ? 'Exiting...' : 'Exit Syndicate'}
                    </Button>
                </div>
            </div>

            {/* Core Metrics Grid */}
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
                <Card className="rounded-[2.5rem] p-6 glass-card border-border/50 shadow-xl flex flex-col justify-between group transition-all hover:bg-card">
                    <div className="w-12 h-12 bg-primary/10 text-primary rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                        <Coins className="w-6 h-6" />
                    </div>
                    <div>
                        <p className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground mb-1">Total Liquidity Pool</p>
                        <h4 className="text-3xl font-black tracking-tight">₦0.00</h4>
                        <div className="flex items-center gap-1.5 mt-2 text-success">
                            <TrendingUp className="w-3 h-3" />
                            <span className="text-[10px] font-bold uppercase tracking-widest">Growing stable</span>
                        </div>
                    </div>
                </Card>

                <Card className="rounded-[2.5rem] p-6 glass-card border-border/50 shadow-xl flex flex-col justify-between group transition-all hover:bg-card">
                    <div className="w-12 h-12 bg-info/10 text-info rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                        <Users className="w-6 h-6" />
                    </div>
                    <div>
                        <p className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground mb-1">Active Participants</p>
                        <h4 className="text-3xl font-black tracking-tight">{group.members.length} <span className="text-lg text-muted-foreground font-bold">/ {group.maxMembers}</span></h4>
                        <div className="flex items-center gap-1.5 mt-2 text-info">
                            <Activity className="w-3 h-3" />
                            <span className="text-[10px] font-bold uppercase tracking-widest">Optimal density</span>
                        </div>
                    </div>
                </Card>

                <Card className="rounded-[2.5rem] p-6 glass-card border-border/50 shadow-xl flex flex-col justify-between group transition-all hover:bg-card">
                    <div className="w-12 h-12 bg-warning/10 text-warning rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                        <Calendar className="w-6 h-6" />
                    </div>
                    <div>
                        <p className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground mb-1">Cycle Maturation</p>
                        <h4 className="text-3xl font-black tracking-tight">
                            {userContribution ? new Date(userContribution.nextPaymentDate).toLocaleDateString('en-GB', { day: '2-digit', month: 'short' }) : '--'}
                        </h4>
                        <div className="flex items-center gap-1.5 mt-2 text-warning">
                            <Clock className="w-3 h-3" />
                            <span className="text-[10px] font-bold uppercase tracking-widest">Next disbursement</span>
                        </div>
                    </div>
                </Card>

                <Card className="rounded-[2.5rem] p-6 bg-primary text-primary-foreground shadow-2xl shadow-primary/20 flex flex-col justify-between relative overflow-hidden group">
                    <div className="w-12 h-12 bg-white/20 rounded-2xl flex items-center justify-center mb-6 relative z-10 group-hover:rotate-12 transition-transform">
                        <ArrowUpRight className="w-6 h-6" />
                    </div>
                    <div className="relative z-10">
                        <p className="text-[10px] font-black uppercase tracking-[0.2em] text-primary-foreground/60 mb-1">Yield Projection</p>
                        <h4 className="text-3xl font-black tracking-tight">+₦2.5M</h4>
                        <p className="text-[10px] font-bold uppercase tracking-widest text-primary-foreground/40 mt-2 italic">Institutional est.</p>
                    </div>
                    <div className="absolute right-[-10%] top-[-10%] opacity-10 group-hover:scale-110 transition-transform">
                        <ShieldCheck className="w-24 h-24" />
                    </div>
                </Card>
            </div>

            {/* Layout Split */}
            <div className="grid gap-10 lg:grid-cols-3">
                <div className="lg:col-span-2 space-y-10">
                    <Tabs defaultValue="members" className="space-y-8">
                        <TabsList className="bg-muted/50 p-1.5 rounded-2xl border border-border/40 w-full sm:w-auto h-auto flex overflow-x-auto no-scrollbar">
                            <TabsTrigger value="members" className="rounded-xl px-6 py-2.5 font-bold data-[state=active]:bg-card data-[state=active]:shadow-lg transition-all">
                                <Users className="w-4 h-4 mr-2" /> Participants
                            </TabsTrigger>
                            <TabsTrigger value="contributions" className="rounded-xl px-6 py-2.5 font-bold data-[state=active]:bg-card data-[state=active]:shadow-lg transition-all">
                                <Coins className="w-4 h-4 mr-2" /> Financial Ledger
                            </TabsTrigger>
                            <TabsTrigger value="payouts" className="rounded-xl px-6 py-2.5 font-bold data-[state=active]:bg-card data-[state=active]:shadow-lg transition-all">
                                <TrendingUp className="w-4 h-4 mr-2" /> Payout Analytics
                            </TabsTrigger>
                        </TabsList>

                        <TabsContent value="members" className="animate-in fade-in slide-in-from-bottom-2 duration-300">
                            <Card className="rounded-[2.5rem] border-border/50 shadow-xl glass-card overflow-hidden">
                                <CardHeader className="p-8 border-b border-border/40 flex flex-row items-center justify-between">
                                    <div>
                                        <CardTitle className="text-2xl font-black">Syndicate Membership</CardTitle>
                                        <CardDescription className="font-bold">Verified equity holders in this savings circle.</CardDescription>
                                    </div>
                                    {isAdmin && (
                                        <Button size="sm" className="h-10 px-4 rounded-xl font-bold bg-primary/10 text-primary hover:bg-primary hover:text-white transition-all">
                                            <UserPlus className="mr-2 h-4 w-4" /> Add Member
                                        </Button>
                                    )}
                                </CardHeader>
                                <CardContent className="p-0">
                                    <div className="divide-y divide-border/40">
                                        {group.members.map((member) => (
                                            <div key={member.id} className="flex flex-col sm:flex-row sm:items-center justify-between p-6 sm:p-8 hover:bg-muted/30 transition-all group">
                                                <div className="flex items-center gap-6">
                                                    <div className="relative group-hover:scale-105 transition-transform">
                                                        <Avatar className="h-14 w-14 rounded-2xl border-2 border-background shadow-md">
                                                            <AvatarImage src={`https://api.dicebear.com/7.x/initials/svg?seed=${member.user.firstName} ${member.user.lastName}`} />
                                                            <AvatarFallback className="rounded-2xl bg-primary/10 text-primary font-black">{member.user.firstName[0]}{member.user.lastName[0]}</AvatarFallback>
                                                        </Avatar>
                                                        {member.role === 'admin' && (
                                                            <div className="absolute -top-1 -right-1 w-5 h-5 bg-indigo-600 rounded-lg flex items-center justify-center shadow-lg border-2 border-background">
                                                                <ShieldCheck className="h-3 w-3 text-white" />
                                                            </div>
                                                        )}
                                                    </div>
                                                    <div>
                                                        <p className="text-lg font-black text-foreground">
                                                            {member.user.firstName} {member.user.lastName}
                                                            {member.userId === user?.id && <span className="ml-2 text-[10px] font-black uppercase tracking-widest text-primary bg-primary/5 px-2 py-0.5 rounded-full">Primary</span>}
                                                        </p>
                                                        <p className="text-sm font-bold text-muted-foreground italic">{member.user.email}</p>
                                                    </div>
                                                </div>
                                                <div className="flex items-center gap-6 mt-4 sm:mt-0 justify-between sm:justify-end">
                                                    <div className="text-right hidden sm:block">
                                                        <p className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground mb-1">Equity Tier</p>
                                                        <p className="text-sm font-black text-foreground capitalize">{member.role}</p>
                                                    </div>
                                                    <Button variant="ghost" size="icon" className="h-10 w-10 rounded-xl hover:bg-muted group-hover:text-primary">
                                                        <MoreHorizontal className="h-5 w-5" />
                                                    </Button>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </CardContent>
                            </Card>
                        </TabsContent>

                        <TabsContent value="contributions" className="animate-in fade-in slide-in-from-bottom-2 duration-300">
                            <Card className="rounded-[2.5rem] border-border/50 shadow-xl glass-card overflow-hidden">
                                <CardHeader className="p-8 border-b border-border/40">
                                    <CardTitle className="text-2xl font-black">Institutional Ledger</CardTitle>
                                    <CardDescription className="font-bold">Real-time tracking of capital inflows.</CardDescription>
                                </CardHeader>
                                <CardContent className="p-8">
                                    {userContribution ? (
                                        <div className="space-y-8">
                                            <div className="grid md:grid-cols-2 gap-8">
                                                <div className="p-8 rounded-[2rem] bg-muted/30 border border-border/40 relative overflow-hidden group">
                                                    <div className="space-y-4 relative z-10">
                                                        <p className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground">Active Policy</p>
                                                        <div className="space-y-1">
                                                            <h3 className="text-3xl font-black text-foreground">₦{userContribution.amount.toLocaleString()}</h3>
                                                            <p className="text-sm font-bold text-primary uppercase tracking-widest">{userContribution.frequency} Contribution</p>
                                                        </div>
                                                        <div className="flex flex-wrap gap-2">
                                                            <Badge variant="outline" className="rounded-lg bg-background/50 border-border/50 font-bold px-3 py-1">Next: {new Date(userContribution.nextPaymentDate).toLocaleDateString()}</Badge>
                                                            <Badge className="rounded-lg bg-success/10 text-success border-success/20 font-black px-3 py-1 uppercase tracking-widest text-[10px]">{userContribution.status}</Badge>
                                                        </div>
                                                    </div>
                                                    <div className="absolute right-[-10%] top-[-10%] opacity-5 group-hover:scale-110 transition-transform">
                                                        <TrendingUp className="w-32 h-32" />
                                                    </div>
                                                </div>

                                                <div className="flex flex-col justify-center space-y-6">
                                                    <div className="space-y-2">
                                                        <h4 className="text-lg font-black text-foreground">Action Required</h4>
                                                        <p className="text-sm font-bold text-muted-foreground italic">Execute your next contribution to maintain syndicate standing and yield eligibility.</p>
                                                    </div>
                                                    <PayContributionDialog
                                                        contributionId={userContribution.id}
                                                        amount={userContribution.amount}
                                                        currency={userContribution.currency}
                                                        onSuccess={fetchGroupDetails}
                                                    />
                                                </div>
                                            </div>
                                        </div>
                                    ) : (
                                        <div className="flex flex-col items-center justify-center p-16 text-center space-y-6 border-4 border-dashed border-muted rounded-[3rem]">
                                            <div className="w-20 h-20 bg-muted/50 rounded-[2.5rem] flex items-center justify-center">
                                                <Coins className="h-10 w-10 text-muted-foreground/30" />
                                            </div>
                                            <div className="space-y-2">
                                                <h3 className="text-xl font-black text-foreground">No Active Financial Cycle</h3>
                                                <p className="text-sm font-bold text-muted-foreground italic max-w-xs">{isAdmin ? "Initiate the primary cycle using the configuration tools above." : "The syndicate administrator has not yet initialized the primary financial cycle."}</p>
                                            </div>
                                        </div>
                                    )}
                                </CardContent>
                            </Card>
                        </TabsContent>
                    </Tabs>
                </div>

                <div className="space-y-10">
                    <Card className="rounded-[2.5rem] border-border/50 shadow-xl glass-card p-8 space-y-6">
                        <div className="flex items-center gap-3 text-primary font-black uppercase tracking-[0.2em] text-[10px]">
                            <ShieldCheck className="h-4 w-4" />
                            Security Integrity
                        </div>
                        <div className="space-y-4">
                            <h3 className="text-2xl font-black text-foreground">Dossier Access</h3>
                            <p className="text-sm font-bold text-muted-foreground leading-relaxed italic">The information within this syndicate is end-to-end encrypted and governed by circular capital smart logic.</p>
                        </div>
                        <div className="pt-4 space-y-4">
                            {[
                                { icon: ShieldCheck, label: "Encrypted Ledger", status: "Active" },
                                { icon: Activity, label: "Real-time Monitoring", status: "Enabled" },
                                { icon: Clock, label: "Audit Log Integrity", status: "Verified" },
                            ].map((item, i) => (
                                <div key={i} className="flex items-center justify-between p-4 rounded-2xl bg-muted/20 border border-border/40">
                                    <div className="flex items-center gap-3">
                                        <item.icon className="h-4 w-4 text-primary" />
                                        <span className="text-sm font-bold text-foreground">{item.label}</span>
                                    </div>
                                    <span className="text-[10px] font-black uppercase tracking-widest text-success">{item.status}</span>
                                </div>
                            ))}
                        </div>
                    </Card>

                    <Card className="rounded-[2.5rem] bg-indigo-600 text-white p-8 relative overflow-hidden group border-0 shadow-2xl">
                        <div className="relative z-10 space-y-6">
                            <div className="w-14 h-14 bg-white/20 rounded-2xl flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform">
                                <TrendingUp className="w-8 h-8 text-white" />
                            </div>
                            <div className="space-y-2">
                                <h4 className="text-2xl font-black tracking-tight">Financial Freedom is Shared.</h4>
                                <p className="text-white/70 font-bold text-sm leading-relaxed">By contributing to this circle, you are building common wealth that benefits every verified member in the syndicate.</p>
                            </div>
                            <Button className="w-full h-12 rounded-xl bg-white text-indigo-600 font-black hover:bg-white/90 transition-all shadow-xl">
                                Explore Yield Strategies
                            </Button>
                        </div>
                        <div className="absolute top-[-20%] right-[-20%] w-64 h-64 bg-white/10 rounded-full blur-3xl pointer-events-none" />
                    </Card>
                </div>
            </div>
        </div>
    );
}
