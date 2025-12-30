'use client';

import { useState, useEffect } from 'react';
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { ShieldCheck, Wallet, Users, Target, Rocket, ChevronRight, X } from "lucide-react";
import { cn } from "@/lib/utils";

const onboardingSteps = [
    {
        title: "Welcome to the Syndicate",
        description: "You've entered an institutional-grade financial ecosystem designed for collaborative wealth building.",
        icon: ShieldCheck,
        color: "bg-primary/10 text-primary",
        accent: "bg-primary"
    },
    {
        title: "Digital Vaults",
        description: "Manage multi-currency wallets with end-to-end encryption. Your capital is secured at the highest level of clearance.",
        icon: Wallet,
        color: "bg-success/10 text-success",
        accent: "bg-success"
    },
    {
        title: "Strategic Syndicates",
        description: "Join or create savings circles. Pool resources with verified members to reach collective financial objectives.",
        icon: Users,
        color: "bg-info/10 text-info",
        accent: "bg-info"
    },
    {
        title: "Automated Capital",
        description: "Configure automated contributions to maintain your syndicate standing and ensure consistent wealth accumulation.",
        icon: Target,
        color: "bg-warning/10 text-warning",
        accent: "bg-warning"
    },
    {
        title: "Mission Ready",
        description: "Your dashboard is now operational. You are ready to begin your journey towards shared financial sovereignty.",
        icon: Rocket,
        color: "bg-indigo-600 text-white",
        accent: "bg-indigo-600"
    }
];

export function OnboardingGuide() {
    const [isOpen, setIsOpen] = useState(false);
    const [currentStep, setCurrentStep] = useState(0);

    useEffect(() => {
        const hasSeenOnboarding = localStorage.getItem('onboarding_seen');
        if (!hasSeenOnboarding) {
            setIsOpen(true);
        }
    }, []);

    const handleClose = () => {
        localStorage.setItem('onboarding_seen', 'true');
        setIsOpen(false);
    };

    const nextStep = () => {
        if (currentStep < onboardingSteps.length - 1) {
            setCurrentStep(currentStep + 1);
        } else {
            handleClose();
        }
    };

    const step = onboardingSteps[currentStep];
    const Icon = step.icon;

    return (
        <Dialog open={isOpen} onOpenChange={(v: boolean) => !v && handleClose()}>
            <DialogContent className="max-w-lg rounded-[3rem] border-0 shadow-2xl p-0 overflow-hidden bg-card/60 backdrop-blur-2xl">
                <div className="relative p-12 space-y-8 flex flex-col items-center text-center">
                    <Button
                        variant="ghost"
                        size="icon"
                        className="absolute top-6 right-6 rounded-full hover:bg-muted font-black"
                        onClick={handleClose}
                    >
                        <X className="h-4 w-4" />
                    </Button>

                    <div className={cn("w-24 h-24 rounded-[2.5rem] flex items-center justify-center transition-all duration-500 scale-110", step.color)}>
                        <Icon className="w-10 h-10" />
                    </div>

                    <div className="space-y-4">
                        <h2 className="text-3xl font-black tracking-tight text-foreground">{step.title}</h2>
                        <p className="text-muted-foreground font-bold text-lg leading-relaxed italic">{step.description}</p>
                    </div>

                    <div className="flex gap-2 justify-center">
                        {onboardingSteps.map((_, i) => (
                            <div
                                key={i}
                                className={cn(
                                    "h-1.5 transition-all duration-300 rounded-full",
                                    i === currentStep ? "w-8 bg-foreground" : "w-1.5 bg-muted-foreground/20"
                                )}
                            />
                        ))}
                    </div>

                    <Button
                        className={cn("w-full h-14 rounded-2xl font-black text-lg shadow-xl transition-all active:scale-95", step.accent, currentStep === onboardingSteps.length - 1 ? "bg-indigo-600 text-white" : "bg-primary text-primary-foreground")}
                        onClick={nextStep}
                    >
                        {currentStep === onboardingSteps.length - 1 ? "Initialize Dashboard" : "Protocol Next"}
                        <ChevronRight className="ml-2 h-5 w-5" />
                    </Button>
                </div>
            </DialogContent>
        </Dialog>
    );
}
