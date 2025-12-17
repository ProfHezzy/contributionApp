"use client"

import { useState } from "react"
import { Plus, PiggyBank, Calendar, ShieldCheck } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog"
import { cn } from "@/lib/utils"

export default function ContributionsPage() {
    const [isCreateOpen, setIsCreateOpen] = useState(false)
    const [amount, setAmount] = useState("")
    const [frequency, setFrequency] = useState("monthly")
    const [isProcessing, setIsProcessing] = useState(false)

    // Mock Data
    const [contributions, setContributions] = useState([
        { id: 1, name: "Car Savings", amount: 50000, frequency: "monthly", progress: 60, nextDate: "Dec 30", status: "Active" },
        { id: 2, name: "Rainy Day Fund", amount: 2000, frequency: "weekly", progress: 25, nextDate: "Dec 18", status: "Active" },
    ])

    const handleCreate = async (e: React.FormEvent) => {
        e.preventDefault()
        setIsProcessing(true)

        setTimeout(() => {
            const newPlan = {
                id: Date.now(),
                name: "New Savings Goal",
                amount: Number(amount),
                frequency: frequency,
                progress: 0,
                nextDate: "Tomorrow",
                status: "Active"
            }
            setContributions([newPlan, ...contributions])
            setIsProcessing(false)
            setIsCreateOpen(false)
            setAmount("")
        }, 1000)
    }

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h2 className="text-2xl font-bold tracking-tight">Contributions</h2>
                    <p className="text-muted-foreground">Track and manage your saving goals.</p>
                </div>
                <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
                    <DialogTrigger asChild>
                        <Button>
                            <Plus className="mr-2 h-4 w-4" /> New Plan
                        </Button>
                    </DialogTrigger>
                    <DialogContent>
                        <form onSubmit={handleCreate}>
                            <DialogHeader>
                                <DialogTitle>Create Contribution Plan</DialogTitle>
                                <DialogDescription>Setup a new automated savings plan.</DialogDescription>
                            </DialogHeader>
                            <div className="grid gap-4 py-4">
                                <div className="grid gap-2">
                                    <Label>Target Name</Label>
                                    <Input placeholder="e.g. Rent, Car" required />
                                </div>
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="grid gap-2">
                                        <Label>Amount (₦)</Label>
                                        <Input type="number" value={amount} onChange={e => setAmount(e.target.value)} required min="500" />
                                    </div>
                                    <div className="grid gap-2">
                                        <Label>Frequency</Label>
                                        <select
                                            className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background disabled:cursor-not-allowed disabled:opacity-50"
                                            value={frequency}
                                            onChange={e => setFrequency(e.target.value)}
                                        >
                                            <option value="daily">Daily</option>
                                            <option value="weekly">Weekly</option>
                                            <option value="monthly">Monthly</option>
                                        </select>
                                    </div>
                                </div>
                            </div>
                            <DialogFooter>
                                <Button type="submit" disabled={isProcessing}>
                                    {isProcessing ? "Creating..." : "Start Plan"}
                                </Button>
                            </DialogFooter>
                        </form>
                    </DialogContent>
                </Dialog>
            </div>

            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {contributions.map((plan) => (
                    <Card key={plan.id}>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="font-medium text-lg">{plan.name}</CardTitle>
                            <PiggyBank className="h-4 w-4 text-muted-foreground" />
                        </CardHeader>
                        <CardContent className="mt-4">
                            <div className="text-2xl font-bold">₦{plan.amount.toLocaleString()}</div>
                            <p className="text-sm text-muted-foreground capitalize">{plan.frequency} contribution</p>

                            <div className="mt-4 space-y-2">
                                <div className="flex justify-between text-sm">
                                    <span className="text-muted-foreground">Progress</span>
                                    <span className="font-medium">{plan.progress}%</span>
                                </div>
                                <div className="h-2 w-full bg-secondary rounded-full overflow-hidden">
                                    <div className="h-full bg-primary" style={{ width: `${plan.progress}%` }} />
                                </div>
                            </div>

                            <div className="mt-4 pt-4 border-t flex justify-between items-center text-sm">
                                <div className="flex items-center gap-2 text-muted-foreground">
                                    <Calendar className="h-3 w-3" />
                                    <span>Next: {plan.nextDate}</span>
                                </div>
                                <div className="flex items-center gap-1 text-green-600 bg-green-50 px-2 py-1 rounded-full text-xs font-medium">
                                    <ShieldCheck className="h-3 w-3" />
                                    Active
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                ))}
            </div>
        </div>
    )
}
