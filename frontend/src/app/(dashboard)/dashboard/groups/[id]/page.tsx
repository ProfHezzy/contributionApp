'use client';

import { useEffect, useState, use } from 'react';
import { useRouter } from 'next/navigation';
import { Users, Calendar, Coins, Settings, UserPlus, LogOut, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Badge } from "@/components/ui/badge";
import api from '@/lib/api';
import { useAuthStore } from '@/store/auth-store';
import { StartCycleDialog } from '@/components/dashboard/start-cycle-dialog';
import { PayContributionDialog } from '@/components/dashboard/pay-contribution-dialog';
import { PayoutDialog } from '@/components/dashboard/payout-dialog';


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

            // Allow multiple contributions? For now assume 1 active per user per group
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
            <div className="flex h-[50vh] items-center justify-center">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
        );
    }

    if (!group) {
        return (
            <div className="flex flex-col items-center justify-center space-y-4 py-8">
                <p className="text-muted-foreground">Group not found or you don't have access.</p>
                <Button onClick={() => router.push('/dashboard/groups')}>Back to Groups</Button>
            </div>
        );
    }

    const isAdmin = group.members.some(m => m.userId === user?.id && m.role === 'admin');

    return (
        <div className="space-y-6">
            <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                <div>
                    <div className="flex items-center gap-2">
                        <h2 className="text-3xl font-bold tracking-tight">{group.name}</h2>
                        <Badge variant={group.status === 'active' ? 'default' : 'secondary'}>
                            {group.status}
                        </Badge>
                    </div>
                    <p className="text-muted-foreground mt-1">{group.description}</p>
                </div>
                <div className="flex gap-2">
                    {isAdmin && (
                        <>
                            {/* Only show Start Cycle if no active contribution for creator (proxy for group start) */}
                            {!userContribution && <StartCycleDialog groupId={id} onSuccess={fetchGroupDetails} />}
                            {userContribution && <PayoutDialog groupId={id} members={group.members} onSuccess={fetchGroupDetails} />}
                            <Button variant="outline">
                                <Settings className="mr-2 h-4 w-4" /> Manage
                            </Button>
                        </>
                    )}
                    <Button variant="destructive" onClick={handleLeaveGroup} disabled={isLeaving}>
                        <LogOut className="mr-2 h-4 w-4" /> {isLeaving ? 'Leaving...' : 'Leave Group'}
                    </Button>
                </div>
            </div>

            <div className="grid gap-4 md:grid-cols-3">
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Total Pool</CardTitle>
                        <Coins className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">₦0.00</div>
                        <p className="text-xs text-muted-foreground">Collected this cycle</p>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Members</CardTitle>
                        <Users className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{group.members.length} / {group.maxMembers}</div>
                        <p className="text-xs text-muted-foreground">Active participants</p>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Next Payout</CardTitle>
                        <Calendar className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">
                            {userContribution ? new Date(userContribution.nextPaymentDate).toLocaleDateString() : '--'}
                        </div>
                        <p className="text-xs text-muted-foreground">
                            {userContribution ? 'Your next due date' : 'No active cycle'}
                        </p>
                    </CardContent>
                </Card>
            </div>

            <Tabs defaultValue="members" className="space-y-4">
                <TabsList>
                    <TabsTrigger value="members">Members</TabsTrigger>
                    <TabsTrigger value="contributions">Contributions</TabsTrigger>
                    <TabsTrigger value="payouts">Payouts</TabsTrigger>
                </TabsList>

                <TabsContent value="members" className="space-y-4">
                    <Card>
                        <CardHeader>
                            <div className="flex items-center justify-between">
                                <div>
                                    <CardTitle>Group Members</CardTitle>
                                    <CardDescription>
                                        Manage members and roles.
                                    </CardDescription>
                                </div>
                                {isAdmin && (
                                    <Button size="sm">
                                        <UserPlus className="mr-2 h-4 w-4" /> Invite Member
                                    </Button>
                                )}
                            </div>
                        </CardHeader>
                        <CardContent>
                            <div className="space-y-4">
                                {group.members.map((member) => (
                                    <div key={member.id} className="flex items-center justify-between p-2 hover:bg-muted/50 rounded-lg">
                                        <div className="flex items-center gap-4">
                                            <Avatar>
                                                <AvatarImage src={`https://api.dicebear.com/7.x/initials/svg?seed=${member.user.firstName} ${member.user.lastName}`} />
                                                <AvatarFallback>{member.user.firstName[0]}{member.user.lastName[0]}</AvatarFallback>
                                            </Avatar>
                                            <div>
                                                <p className="text-sm font-medium leading-none">
                                                    {member.user.firstName} {member.user.lastName}
                                                    {member.userId === user?.id && " (You)"}
                                                </p>
                                                <p className="text-sm text-muted-foreground">{member.user.email}</p>
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <Badge variant={member.role === 'admin' ? 'default' : 'secondary'}>
                                                {member.role}
                                            </Badge>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </CardContent>
                    </Card>
                </TabsContent>

                <TabsContent value="contributions">
                    <Card>
                        <CardHeader>
                            <CardTitle>Contribution History</CardTitle>
                            <CardDescription>View all contributions made to this group.</CardDescription>
                        </CardHeader>
                        <CardContent>
                            <div className="space-y-6">
                                {userContribution ? (
                                    <div className="bg-muted/50 p-6 rounded-lg flex flex-col md:flex-row items-center justify-between gap-4">
                                        <div>
                                            <h3 className="text-lg font-medium">Active Contribution</h3>
                                            <p className="text-sm text-muted-foreground">
                                                {userContribution.currency} {userContribution.amount.toLocaleString()} / {userContribution.frequency}
                                            </p>
                                            <div className="mt-2 flex gap-2">
                                                <Badge variant="outline">Next Due: {new Date(userContribution.nextPaymentDate).toLocaleDateString()}</Badge>
                                                <Badge variant="default">{userContribution.status}</Badge>
                                            </div>
                                        </div>
                                        <div className="w-full md:w-auto">
                                            <PayContributionDialog
                                                contributionId={userContribution.id}
                                                amount={userContribution.amount}
                                                currency={userContribution.currency}
                                                onSuccess={fetchGroupDetails}
                                            />
                                        </div>
                                    </div>
                                ) : (
                                    <div className="flex h-[100px] items-center justify-center text-muted-foreground border-2 border-dashed rounded-lg">
                                        No active contribution cycle.
                                        {isAdmin ? " Start one above!" : " Wait for admin to start."}
                                    </div>
                                )}
                            </div>
                        </CardContent>
                    </Card>
                </TabsContent>
            </Tabs>
        </div>
    );
}
