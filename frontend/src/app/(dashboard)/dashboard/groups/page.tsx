'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Users, Loader2, ArrowRight, ShieldCheck, TrendingUp, Plus, LayoutGrid, Activity, Search, Globe, UserPlus, CheckCircle2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { CreateGroupDialog } from '@/components/dashboard/create-group-dialog';
import api from '@/lib/api';
import { useAuthStore } from '@/store/auth.store';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

interface GroupData {
    id: string;
    name: string;
    description: string;
    type: string;
    status: string;
    maxMembers: number;
    memberCount?: number;
}

export default function GroupsPage() {
    const [myGroups, setMyGroups] = useState<GroupData[]>([]);
    const [discoverGroups, setDiscoverGroups] = useState<GroupData[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isJoining, setIsJoining] = useState<string | null>(null);

    const fetchData = async () => {
        setIsLoading(true);
        try {
            const [myRes, discoverRes] = await Promise.all([
                api.get('/groups'),
                api.get('/groups/discover')
            ]);
            setMyGroups(myRes.data);
            setDiscoverGroups(discoverRes.data);
        } catch (error) {
            console.error('Failed to fetch groups', error);
        } finally {
            setIsLoading(false);
        }
    };

    const hydrated = useAuthStore(state => state.hydrated);

    useEffect(() => {
        if (hydrated) {
            fetchData();
        }
    }, [hydrated]);

    const handleJoin = async (groupId: string) => {
        setIsJoining(groupId);
        try {
            await api.post(`/groups/${groupId}/join`);
            await fetchData(); // Refresh data
        } catch (error) {
            console.error('Failed to join group', error);
        } finally {
            setIsJoining(null);
        }
    };

    return (
        <div className="space-y-10 pb-10">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
                <div className="space-y-2">
                    <div className="flex items-center gap-2 text-primary font-bold text-sm uppercase tracking-[0.2em]">
                        <Users className="w-4 h-4" />
                        Syndicate Management
                    </div>
                    <h2 className="text-4xl font-black tracking-tight text-foreground">Savings Circles <span className="text-primary/50">.</span></h2>
                    <p className="text-muted-foreground font-medium text-lg">Scale your capital through secure, community-driven syndicates.</p>
                </div>
                <div className="flex items-center gap-3">
                    <CreateGroupDialog onSuccess={fetchData} />
                </div>
            </div>

            <Tabs defaultValue="my-groups" className="space-y-8">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                    <TabsList className="bg-muted/50 p-1 rounded-2xl border border-border/40 h-auto">
                        <TabsTrigger value="my-groups" className="rounded-xl px-6 py-2.5 font-bold data-[state=active]:bg-card data-[state=active]:shadow-lg transition-all">
                            <Users className="w-4 h-4 mr-2" /> My Syndicates
                        </TabsTrigger>
                        <TabsTrigger value="discover" className="rounded-xl px-6 py-2.5 font-bold data-[state=active]:bg-card data-[state=active]:shadow-lg transition-all">
                            <Globe className="w-4 h-4 mr-2" /> Discover
                        </TabsTrigger>
                    </TabsList>

                    <div className="flex-1 max-w-sm relative">
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                        <input
                            placeholder="Search directory..."
                            className="w-full h-12 pl-12 pr-4 bg-muted/30 border border-border/40 rounded-2xl text-sm font-bold focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all"
                        />
                    </div>
                </div>

                <TabsContent value="my-groups" className="animate-in fade-in slide-in-from-bottom-2 duration-300">
                    {isLoading ? (
                        <div className="flex flex-col items-center justify-center py-24 gap-4">
                            <Loader2 className="h-10 w-10 animate-spin text-primary" />
                            <p className="font-bold text-muted-foreground animate-pulse">Syncing your dossier...</p>
                        </div>
                    ) : myGroups.length === 0 ? (
                        <EmptyGroupsState onAction={() => { }} />
                    ) : (
                        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                            {myGroups.map((group) => (
                                <GroupCard key={group.id} group={group} isMember={true} />
                            ))}
                        </div>
                    )}
                </TabsContent>

                <TabsContent value="discover" className="animate-in fade-in slide-in-from-bottom-2 duration-300">
                    {isLoading ? (
                        <div className="flex flex-col items-center justify-center py-24 gap-4">
                            <Loader2 className="h-10 w-10 animate-spin text-primary" />
                            <p className="font-bold text-muted-foreground animate-pulse">Scanning global networks...</p>
                        </div>
                    ) : discoverGroups.length === 0 ? (
                        <Card className="rounded-[3rem] border-2 border-dashed border-border/50 py-24 bg-muted/10 text-center">
                            <div className="space-y-4 max-w-md mx-auto">
                                <Globe className="h-12 w-12 text-muted-foreground/30 mx-auto" />
                                <h3 className="text-xl font-black">All Syndicates Explored</h3>
                                <p className="text-muted-foreground font-medium italic">You've joined all available circles or the directory is currently quiet.</p>
                            </div>
                        </Card>
                    ) : (
                        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                            {discoverGroups.map((group) => (
                                <GroupCard
                                    key={group.id}
                                    group={group}
                                    isMember={false}
                                    onJoin={() => handleJoin(group.id)}
                                    isJoining={isJoining === group.id}
                                />
                            ))}
                        </div>
                    )}
                </TabsContent>
            </Tabs>
        </div>
    );
}

function GroupCard({
    group,
    isMember,
    onJoin,
    isJoining
}: {
    group: GroupData,
    isMember: boolean,
    onJoin?: () => void,
    isJoining?: boolean
}) {
    const CardWrapper = isMember ? Link : 'div';

    return (
        <Card className="rounded-[2.5rem] border-border/50 shadow-xl glass-card overflow-hidden group hover:border-primary/50 transition-all h-full flex flex-col">
            <div className="p-8 pb-4 flex-1">
                <div className="flex justify-between items-start mb-4">
                    <Badge variant="outline" className={cn(
                        "px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest",
                        group.status === 'ACTIVE' ? "bg-success/10 text-success border-success/20" : "bg-muted text-muted-foreground"
                    )}>
                        <div className={cn("w-1.5 h-1.5 rounded-full mr-1.5", group.status === 'ACTIVE' ? "bg-success animate-pulse" : "bg-muted-foreground")} />
                        {group.status}
                    </Badge>
                    <Badge variant="outline" className="px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest border-primary/20 text-primary">
                        {group.type.replace('_', ' ')}
                    </Badge>
                </div>
                <h3 className="text-2xl font-black truncate group-hover:text-primary transition-colors">{group.name}</h3>
                <p className="line-clamp-2 font-medium text-sm pt-2 text-muted-foreground italic">
                    {group.description || "Sophisticated wealth accumulation Syndicate with modular contribution cycles."}
                </p>

                <div className="mt-8 pt-6 border-t border-border/40 flex items-center justify-between">
                    <div className="space-y-1">
                        <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Network</p>
                        <div className="flex items-center gap-2 font-black text-foreground">
                            <Users className="w-4 h-4 text-primary" />
                            <span>{group.maxMembers} Limit</span>
                        </div>
                    </div>
                    <div className="space-y-1 text-right">
                        <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Integrity</p>
                        <div className="flex items-center gap-1.5 font-black text-success">
                            <ShieldCheck className="w-4 h-4" />
                            <span>Verified</span>
                        </div>
                    </div>
                </div>
            </div>
            <CardFooter className="p-0 border-t border-border/40 overflow-hidden">
                {isMember ? (
                    <Link href={`/dashboard/groups/${group.id}`} className="w-full">
                        <Button variant="ghost" className="w-full h-14 rounded-none font-bold text-primary group-hover:bg-primary group-hover:text-white transition-all">
                            Open Dossier <ArrowRight className="h-4 w-4 ml-2" />
                        </Button>
                    </Link>
                ) : (
                    <Button
                        onClick={onJoin}
                        disabled={isJoining}
                        variant="ghost"
                        className="w-full h-14 rounded-none font-bold text-primary hover:bg-primary hover:text-white transition-all"
                    >
                        {isJoining ? (
                            <Loader2 className="h-4 w-4 animate-spin" />
                        ) : (
                            <span className="flex items-center">
                                Join Syndicate <UserPlus className="h-4 w-4 ml-2" />
                            </span>
                        )}
                    </Button>
                )}
            </CardFooter>
        </Card>
    );
}

function EmptyGroupsState({ onAction }: { onAction: () => void }) {
    return (
        <Card className="rounded-[3rem] border-2 border-dashed border-border/50 py-24 bg-muted/10">
            <div className="flex flex-col items-center justify-center text-center space-y-6 max-w-md mx-auto">
                <div className="w-20 h-20 bg-muted rounded-[2.5rem] flex items-center justify-center shadow-inner">
                    <Users className="h-10 w-10 text-muted-foreground/50" />
                </div>
                <div className="space-y-2">
                    <h3 className="text-2xl font-black text-foreground">No Syndicates Found</h3>
                    <p className="text-muted-foreground font-medium">
                        You aren't currently part of any savings circles. Find one in the directory or create your own.
                    </p>
                </div>
                <div className="flex gap-4">
                    <CreateGroupDialog onSuccess={() => window.location.reload()} />
                </div>
            </div>
        </Card>
    );
}
