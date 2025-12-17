'use client';

import { useState, useMemo } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Loader2, ArrowRightLeft } from 'lucide-react';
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

const payoutSchema = z.object({
    amount: z.string().transform(Number).pipe(z.number().min(1, 'Amount must be greater than 0')),
    recipientId: z.string().uuid('Invalid recipient'),
    description: z.string().optional(),
});

type PayoutFormValues = z.infer<typeof payoutSchema>;

interface Member {
    id: string;
    userId: string;
    user: {
        firstName: string;
        lastName: string;
    };
}

interface PayoutDialogProps {
    groupId: string;
    members: Member[];
    onSuccess: () => void;
}

export function PayoutDialog({ groupId, members, onSuccess }: PayoutDialogProps) {
    const [open, setOpen] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const {
        register,
        handleSubmit,
        setValue,
        formState: { errors },
        reset
    } = useForm<PayoutFormValues>({
        resolver: zodResolver(payoutSchema),
    });

    const onSubmit = async (data: PayoutFormValues) => {
        setIsLoading(true);
        setError(null);
        try {
            await api.post('/contributions/payout', {
                ...data,
                groupId,
            });
            setOpen(false);
            reset();
            onSuccess();
        } catch (err: any) {
            setError(err.response?.data?.message || 'Payout processing failed');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                <Button variant="secondary">
                    <ArrowRightLeft className="mr-2 h-4 w-4" /> Disburse Funds
                </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[425px]">
                <form onSubmit={handleSubmit(onSubmit)}>
                    <DialogHeader>
                        <DialogTitle>Disburse Funds</DialogTitle>
                        <DialogDescription>
                            Payout collected contributions to a member.
                        </DialogDescription>
                    </DialogHeader>
                    <div className="grid gap-4 py-4">
                        <div className="space-y-2">
                            <Label htmlFor="recipient">Recipient</Label>
                            <Select
                                onValueChange={(value) => setValue('recipientId', value)}
                            >
                                <SelectTrigger>
                                    <SelectValue placeholder="Select member" />
                                </SelectTrigger>
                                <SelectContent>
                                    {members.map((member) => (
                                        <SelectItem key={member.userId} value={member.userId}>
                                            {member.user.firstName} {member.user.lastName}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                            {errors.recipientId && <p className="text-sm text-red-500">{errors.recipientId.message}</p>}
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="amount">Amount</Label>
                            <Input
                                id="amount"
                                type="number"
                                placeholder="e.g. 50000"
                                {...register('amount')}
                            />
                            {errors.amount && <p className="text-sm text-red-500">{errors.amount.message}</p>}
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="description">Note (Optional)</Label>
                            <Input
                                id="description"
                                placeholder="e.g. Cycle 1 Payout"
                                {...register('description')}
                            />
                        </div>

                        {error && <div className="p-3 text-sm text-red-500 bg-red-50 rounded-md">{error}</div>}
                    </div>
                    <DialogFooter>
                        <Button type="submit" disabled={isLoading}>
                            {isLoading ? (
                                <>
                                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                    Processing...
                                </>
                            ) : (
                                "Process Payout"
                            )}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}
