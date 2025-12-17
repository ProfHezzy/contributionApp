'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Loader2, PlayCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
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

const startCycleSchema = z.object({
    amount: z.string().transform(Number).pipe(z.number().min(1, 'Amount must be greater than 0')),
    frequency: z.enum(['daily', 'weekly', 'biweekly', 'monthly']),
    startDate: z.string().refine((date) => new Date(date) >= new Date(new Date().setHours(0, 0, 0, 0)), {
        message: 'Start date must be today or in the future',
    }),
});

type StartCycleFormValues = z.infer<typeof startCycleSchema>;

interface StartCycleDialogProps {
    groupId: string;
    onSuccess: () => void;
}

export function StartCycleDialog({ groupId, onSuccess }: StartCycleDialogProps) {
    const [open, setOpen] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const {
        register,
        handleSubmit,
        setValue,
        formState: { errors },
    } = useForm<StartCycleFormValues>({
        resolver: zodResolver(startCycleSchema),
        defaultValues: {
            frequency: 'monthly',
            startDate: new Date().toISOString().split('T')[0],
        }
    });

    const onSubmit = async (data: StartCycleFormValues) => {
        setIsLoading(true);
        setError(null);
        try {
            await api.post(`/groups/${groupId}/start-cycle`, data);
            setOpen(false);
            onSuccess();
        } catch (err: any) {
            setError(err.response?.data?.message || 'Failed to start cycle');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                <Button>
                    <PlayCircle className="mr-2 h-4 w-4" /> Start Cycle
                </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[425px]">
                <form onSubmit={handleSubmit(onSubmit)}>
                    <DialogHeader>
                        <DialogTitle>Start Contribution Cycle</DialogTitle>
                        <DialogDescription>
                            Set the contribution parameters for all group members.
                        </DialogDescription>
                    </DialogHeader>
                    <div className="grid gap-4 py-4">
                        <div className="space-y-2">
                            <Label htmlFor="amount">Contribution Amount (Per Member)</Label>
                            <Input
                                id="amount"
                                type="number"
                                placeholder="e.g. 5000"
                                {...register('amount')}
                            />
                            {errors.amount && <p className="text-sm text-red-500">{errors.amount.message}</p>}
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="frequency">Frequency</Label>
                            <Select
                                onValueChange={(value) => setValue('frequency', value as any)}
                                defaultValue="monthly"
                            >
                                <SelectTrigger>
                                    <SelectValue placeholder="Select frequency" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="daily">Daily</SelectItem>
                                    <SelectItem value="weekly">Weekly</SelectItem>
                                    <SelectItem value="biweekly">Bi-weekly</SelectItem>
                                    <SelectItem value="monthly">Monthly</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="startDate">Start Date</Label>
                            <Input
                                id="startDate"
                                type="date"
                                {...register('startDate')}
                            />
                            {errors.startDate && <p className="text-sm text-red-500">{errors.startDate.message}</p>}
                        </div>

                        {error && <div className="p-3 text-sm text-red-500 bg-red-50 rounded-md">{error}</div>}
                    </div>
                    <DialogFooter>
                        <Button type="submit" disabled={isLoading}>
                            {isLoading ? (
                                <>
                                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                    Starting...
                                </>
                            ) : (
                                "Start Cycle"
                            )}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}
