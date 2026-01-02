import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { CreditCard, Building, Plus } from "lucide-react";
import { cn } from "@/lib/utils";

interface PaymentMethod {
    id: string;
    type: string;
    lastFour?: string;
    provider: string;
    details: any;
}

interface PaymentMethodSelectorProps {
    methods: PaymentMethod[];
    selectedMethodId: string | 'new_card' | 'bank_transfer';
    onSelect: (value: string) => void;
}

export function PaymentMethodSelector({ methods, selectedMethodId, onSelect }: PaymentMethodSelectorProps) {
    return (
        <RadioGroup value={selectedMethodId} onValueChange={onSelect} className="grid grid-cols-1 gap-4">
            {methods.map((method) => (
                <div key={method.id}>
                    <RadioGroupItem value={method.id} id={method.id} className="peer sr-only" />
                    <Label
                        htmlFor={method.id}
                        className="flex flex-col items-center justify-between rounded-xl border-2 border-muted bg-popover p-4 hover:bg-accent hover:text-accent-foreground peer-data-[state=checked]:border-primary [&:has([data-state=checked])]:border-primary transition-all cursor-pointer"
                    >
                        <div className="flex w-full items-center gap-4">
                            <div className="p-2 rounded-lg bg-primary/10 text-primary">
                                <CreditCard className="h-6 w-6" />
                            </div>
                            <div className="flex-1">
                                <p className="font-bold text-sm">**** **** **** {method.lastFour}</p>
                                <p className="text-[10px] text-muted-foreground uppercase font-black tracking-wider">{method.details.brand}</p>
                            </div>
                        </div>
                    </Label>
                </div>
            ))}

            <div>
                <RadioGroupItem value="new_card" id="new_card" className="peer sr-only" />
                <Label
                    htmlFor="new_card"
                    className="flex flex-col items-center justify-between rounded-xl border-2 border-muted bg-popover p-4 hover:bg-accent hover:text-accent-foreground peer-data-[state=checked]:border-primary [&:has([data-state=checked])]:border-primary transition-all cursor-pointer"
                >
                    <div className="flex w-full items-center gap-4">
                        <div className="p-2 rounded-lg bg-muted text-muted-foreground">
                            <Plus className="h-6 w-6" />
                        </div>
                        <div className="flex-1">
                            <p className="font-bold text-sm">New Credit / Debit Card</p>
                            <p className="text-[10px] text-muted-foreground uppercase font-black tracking-wider">Instant Deposit</p>
                        </div>
                    </div>
                </Label>
            </div>

            <div>
                <RadioGroupItem value="bank_transfer" id="bank_transfer" className="peer sr-only" />
                <Label
                    htmlFor="bank_transfer"
                    className="flex flex-col items-center justify-between rounded-xl border-2 border-muted bg-popover p-4 hover:bg-accent hover:text-accent-foreground peer-data-[state=checked]:border-primary [&:has([data-state=checked])]:border-primary transition-all cursor-pointer"
                >
                    <div className="flex w-full items-center gap-4">
                        <div className="p-2 rounded-lg bg-muted text-muted-foreground">
                            <Building className="h-6 w-6" />
                        </div>
                        <div className="flex-1">
                            <p className="font-bold text-sm">Bank Transfer</p>
                            <p className="text-[10px] text-muted-foreground uppercase font-black tracking-wider">1-2 Business Days</p>
                        </div>
                    </div>
                </Label>
            </div>
        </RadioGroup>
    );
}
