'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Loader2, Plus, Users } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea'; // Assuming simple textarea for now or input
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

const createGroupSchema = z.object({
    name: z.string().min(3, 'Group name must be at least 3 characters'),
    description: z.string().optional(),
    type: z.enum(['rotational', 'collective', 'target_based', 'custom']),
    visibility: z.enum(['public', 'private', 'invite_only']),
    maxMembers: z.string().transform(Number).pipe(z.number().min(2, 'Must have at least 2 members')),
    // Adding optional fields for MVP simplification if needed, but keeping strictly to DTO for now
});

type CreateGroupFormValues = z.infer<typeof createGroupSchema>;

interface CreateGroupDialogProps {
    onSuccess: () => void;
}

export function CreateGroupDialog({ onSuccess }: CreateGroupDialogProps) {
    const [open, setOpen] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const {
        register,
        handleSubmit,
        setValue,
        reset,
        formState: { errors },
    } = useForm<CreateGroupFormValues>({
        resolver: zodResolver(createGroupSchema),
        defaultValues: {
            type: 'rotational',
            visibility: 'public',
            maxMembers: 10,
        }
    });

    const onSubmit = async (data: CreateGroupFormValues) => {
        setIsLoading(true);
        setError(null);
        try {
            await api.post('/groups', data);
            setOpen(false);
            reset();
            onSuccess();
        } catch (err: any) {
            setError(err.response?.data?.message || 'Failed to create group');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                <Button>
                    <Plus className="mr-2 h-4 w-4" /> Create Group
                </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[500px]">
                <form onSubmit={handleSubmit(onSubmit)}>
                    <DialogHeader>
                        <DialogTitle>Create New Group</DialogTitle>
                        <DialogDescription>
                            Start a new savings circle with friends or the community.
                        </DialogDescription>
                    </DialogHeader>
                    <div className="grid gap-4 py-4">
                        <div className="space-y-2">
                            <Label htmlFor="name">Group Name</Label>
                            <Input id="name" placeholder="e.g. Weekly Savers" {...register('name')} />
                            {errors.name && <p className="text-sm text-red-500">{errors.name.message}</p>}
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="type">Group Type</Label>
                            <Select
                                onValueChange={(value) => setValue('type', value as any)}
                                defaultValue="rotational"
                            >
                                <SelectTrigger>
                                    <SelectValue placeholder="Select type" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="rotational">Rotational (Ajo/Esusu)</SelectItem>
                                    <SelectItem value="collective">Collective (Pool)</SelectItem>
                                    <SelectItem value="target_based">Target Based</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="visibility">Visibility</Label>
                            <Select
                                onValueChange={(value) => setValue('visibility', value as any)}
                                defaultValue="public"
                            >
                                <SelectTrigger>
                                    <SelectValue placeholder="Select visibility" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="public">Public (Anyone can join)</SelectItem>
                                    <SelectItem value="private">Private (Invite only)</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="maxMembers">Max Members</Label>
                            <Input
                                id="maxMembers"
                                type="number"
                                {...register('maxMembers')}
                            />
                            {errors.maxMembers && <p className="text-sm text-red-500">{errors.maxMembers.message}</p>}
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="description">Description (Optional)</Label>
                            <Input id="description" placeholder="Describe your group goal..." {...register('description')} />
                        </div>

                        {error && <div className="p-3 text-sm text-red-500 bg-red-50 rounded-md">{error}</div>}
                    </div>
                    <DialogFooter>
                        <Button type="submit" disabled={isLoading}>
                            {isLoading ? (
                                <>
                                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                    Creating...
                                </>
                            ) : (
                                "Create Group"
                            )}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}
