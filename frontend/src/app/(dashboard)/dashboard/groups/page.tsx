'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Users, Loader2, ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { Badge } from "@/components/ui/badge"; // Need to make sure this exists or use standard tailwind
import { CreateGroupDialog } from '@/components/dashboard/create-group-dialog';
import api from '@/lib/api';

// Simple Badge component if not exists
function SimpleBadge({ children, variant = 'default' }: { children: React.ReactNode, variant?: 'default' | 'secondary' | 'outline' }) {
    const styles = {
        default: "bg-primary text-primary-foreground hover:bg-primary/80",
        secondary: "bg-secondary text-secondary-foreground hover:bg-secondary/80",
        outline: "text-foreground",
    };
    return (
        <span className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 ${styles[variant]}`}>
            {children}
        </span>
    );
}


interface GroupData {
    id: string;
    name: string;
    description: string;
    type: string;
    status: string;
    maxMembers: number;
    // creatorId, etc.
}

export default function GroupsPage() {
    const [groups, setGroups] = useState<GroupData[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    const fetchGroups = async () => {
        setIsLoading(true);
        try {
            const response = await api.get('/groups');
            setGroups(response.data);
        } catch (error) {
            console.error('Failed to fetch groups', error);
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        fetchGroups();
    }, []);

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h2 className="text-2xl font-bold tracking-tight">Your Groups</h2>
                    <p className="text-muted-foreground">Manage and track your contribution groups.</p>
                </div>
                <CreateGroupDialog onSuccess={fetchGroups} />
            </div>

            {isLoading ? (
                <div className="flex justify-center p-8">
                    <Loader2 className="h-8 w-8 animate-spin text-primary" />
                </div>
            ) : groups.length === 0 ? (
                <Card className="p-8 text-center">
                    <div className="flex flex-col items-center justify-center space-y-4">
                        <div className="p-4 bg-muted rounded-full">
                            <Users className="h-8 w-8 text-muted-foreground" />
                        </div>
                        <div className="space-y-2">
                            <h3 className="text-lg font-medium">No groups yet</h3>
                            <p className="text-sm text-muted-foreground max-w-sm mx-auto">
                                Join a savings circle or create your own to start contributing with others.
                            </p>
                        </div>
                        <CreateGroupDialog onSuccess={fetchGroups} />
                    </div>
                </Card>
            ) : (
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                    {groups.map((group) => (
                        <Link href={`/dashboard/groups/${group.id}`} key={group.id}>
                            <Card className="h-full hover:bg-muted/50 transition-colors cursor-pointer">
                                <CardHeader>
                                    <div className="flex justify-between items-start">
                                        <CardTitle className="truncate pr-4">{group.name}</CardTitle>
                                        <SimpleBadge variant="secondary">{group.type.replace('_', ' ')}</SimpleBadge>
                                    </div>
                                    <CardDescription className="line-clamp-2">
                                        {group.description || "No description provided."}
                                    </CardDescription>
                                </CardHeader>
                                <CardContent>
                                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                                        <Users className="h-4 w-4" />
                                        <span>Max {group.maxMembers} members</span>
                                    </div>
                                    {/* Additional stats could go here */}
                                </CardContent>
                                <CardFooter>
                                    <Button variant="ghost" className="w-full justify-between p-0 hover:bg-transparent">
                                        View Details <ArrowRight className="h-4 w-4 ml-2" />
                                    </Button>
                                </CardFooter>
                            </Card>
                        </Link>
                    ))}
                </div>
            )}
        </div>
    );
}
