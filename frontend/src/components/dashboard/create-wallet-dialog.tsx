'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Loader2, Plus } from 'lucide-react';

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

const createWalletSchema = z.object({
    currency: z.string().min(3, 'Currency is required'),
});

type CreateWalletFormValues = z.infer<typeof createWalletSchema>;

interface CreateWalletDialogProps {
    onSuccess: () => void;
}

export function CreateWalletDialog({ onSuccess }: CreateWalletDialogProps) {
    const [open, setOpen] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const {
        register,
        handleSubmit,
        setValue,
        reset,
        formState: { errors },
    } = useForm<CreateWalletFormValues>({
        resolver: zodResolver(createWalletSchema),
        defaultValues: {
            currency: 'NGN',
        }
    });

    const onSubmit = async (data: CreateWalletFormValues) => {
        setIsLoading(true);
        setError(null);
        try {
            await api.post('/wallets', data);
            setOpen(false);
            reset();
            onSuccess();
        } catch (err: any) {
            setError(err.response?.data?.message || 'Failed to create wallet');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                <Button>
                    <Plus className="mr-2 h-4 w-4" /> Create Wallet
                </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[425px]">
                <form onSubmit={handleSubmit(onSubmit)}>
                    <DialogHeader>
                        <DialogTitle>Create New Wallet</DialogTitle>
                        <DialogDescription>
                            Create a new wallet to manage funds in a specific currency.
                        </DialogDescription>
                    </DialogHeader>
                    <div className="grid gap-4 py-4">
                        <div className="space-y-2">
                            <Label htmlFor="currency">Currency</Label>
                            <Select
                                onValueChange={(value: string) => setValue('currency', value)}
                                defaultValue="NGN"
                            >
                                <SelectTrigger>
                                    <SelectValue placeholder="Select currency" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="NGN">Nigerian Naira (NGN)</SelectItem>
                                    <SelectItem value="USD">US Dollar (USD)</SelectItem>
                                    <SelectItem value="EUR">Euro (EUR)</SelectItem>
                                    <SelectItem value="GBP">British Pound (GBP)</SelectItem>
                                </SelectContent>
                            </Select>
                            {errors.currency && <p className="text-sm text-red-500">{errors.currency.message}</p>}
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
                                "Create Wallet"
                            )}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}
