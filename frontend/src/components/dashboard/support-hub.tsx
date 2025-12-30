'use client';

import { useState, useRef, useEffect } from 'react';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { MessageSquare, Bot, User, X, Send, Sparkles, Headphones, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { ScrollArea } from "@/components/ui/scroll-area";

interface Message {
    id: string;
    role: 'aura' | 'user';
    content: string;
    timestamp: Date;
}

const AURA_KNOWLEDGE_BASE = {
    navigation: [
        "To view your assets, go to the **Wallets** section.",
        "You can manage your circles in the **Groups** tab.",
        "Your financial overview is available on the **Main Dashboard**.",
        "Security settings can be adjusted in the **Settings** menu."
    ],
    payments: [
        "Transactions are processed through our secure enterprise gateway.",
        "You can fund your vault via the **Deposit** button in the Wallets view.",
        "Payouts are disbursed automatically based on group protocols."
    ],
    scope_denial: "I specialize exclusively in **ContribApp** protocols (Navigation, Wallets, Transactions, and Group Management). I am unable to provide information on matters outside this institutional scope."
};

export function SupportHub() {
    const [isOpen, setIsOpen] = useState(false);
    const [activeTab, setActiveTab] = useState('aura');
    const [input, setInput] = useState('');
    const [messages, setMessages] = useState<Message[]>([
        {
            id: '1',
            role: 'aura',
            content: "Greetings. I am Aura, your premium AI concierge. How may I assist your financial journey today?",
            timestamp: new Date()
        }
    ]);
    const [isTyping, setIsTyping] = useState(false);
    const scrollRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (scrollRef.current) {
            scrollRef.current.scrollIntoView({ behavior: 'smooth' });
        }
    }, [messages, isTyping]);

    const auraEngine = (query: string): string => {
        const q = query.toLowerCase();
        if (q.includes('navigate') || q.includes('how to') || q.includes('where is') || q.includes('go to')) {
            return AURA_KNOWLEDGE_BASE.navigation[Math.floor(Math.random() * AURA_KNOWLEDGE_BASE.navigation.length)];
        }
        if (q.includes('pay') || q.includes('transaction') || q.includes('money') || q.includes('fund') || q.includes('deposit') || q.includes('withdraw')) {
            return AURA_KNOWLEDGE_BASE.payments[Math.floor(Math.random() * AURA_KNOWLEDGE_BASE.payments.length)];
        }
        if (q.includes('group') || q.includes('syndicate') || q.includes('circle')) {
            return "Groups (Syndicates) are the core of our platform. You can create or join them from the **Groups** page.";
        }
        return AURA_KNOWLEDGE_BASE.scope_denial;
    };

    const handleSend = async () => {
        if (!input.trim() || isTyping) return;

        const userMsg: Message = {
            id: Date.now().toString(),
            role: 'user',
            content: input,
            timestamp: new Date()
        };

        setMessages(prev => [...prev, userMsg]);
        setInput('');
        setIsTyping(true);

        // Simulate AI "Thinking" and "Typing"
        setTimeout(() => {
            const auraResponse = auraEngine(userMsg.content);
            const auraMsg: Message = {
                id: (Date.now() + 1).toString(),
                role: 'aura',
                content: auraResponse,
                timestamp: new Date()
            };
            setMessages(prev => [...prev, auraMsg]);
            setIsTyping(false);
        }, 1500);
    };

    const handleKeyPress = (e: React.KeyboardEvent) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            handleSend();
        }
    };

    return (
        <>
            {/* Floating Toggle Button */}
            <div className="fixed bottom-8 right-8 z-[200]">
                <Button
                    onClick={() => setIsOpen(!isOpen)}
                    className={cn(
                        "w-16 h-16 rounded-full shadow-2xl transition-all duration-300 hover:scale-110 active:scale-95 group border-4 border-background/20",
                        isOpen ? "bg-destructive hover:bg-destructive/90 rotate-90" : "bg-primary hover:bg-primary/90 shadow-primary/20"
                    )}
                >
                    {isOpen ? (
                        <X className="w-8 h-8 text-white" />
                    ) : (
                        <div className="relative">
                            <MessageSquare className="w-8 h-8 text-white group-hover:hidden" />
                            <Headphones className="w-8 h-8 text-white hidden group-hover:block animate-pulse" />
                            <div className="absolute -top-1 -right-1 w-4 h-4 bg-success border-2 border-primary rounded-full group-hover:animate-ping" />
                        </div>
                    )}
                </Button>
            </div>

            {/* Support Interface */}
            {isOpen && (
                <div className="fixed bottom-28 right-8 z-[200] w-[450px] h-[650px] animate-in fade-in slide-in-from-bottom-5 duration-300">
                    <Card className="h-full flex flex-col rounded-[2.5rem] border-border/50 shadow-[0_32px_128px_-16px_rgba(0,0,0,0.5)] glass-card overflow-hidden border-2">
                        <CardHeader className="bg-primary p-6 text-white space-y-1 relative overflow-hidden shrink-0 border-b-2 border-white/10">
                            <div className="absolute top-[-20%] right-[-10%] w-48 h-48 bg-white/10 rounded-full blur-3xl" />
                            <div className="flex items-center gap-3 relative z-10">
                                <div className="w-12 h-12 bg-white/20 rounded-2xl flex items-center justify-center backdrop-blur-md border border-white/20 shadow-inner">
                                    <Sparkles className="w-6 h-6" />
                                </div>
                                <div>
                                    <CardTitle className="text-xl font-black italic tracking-tight">CX Hub</CardTitle>
                                    <CardDescription className="text-white/70 font-bold text-xs uppercase tracking-widest leading-none">Institutional Protocol</CardDescription>
                                </div>
                            </div>
                        </CardHeader>

                        <div className="flex-1 flex flex-col bg-background/80 backdrop-blur-xl overflow-hidden">
                            <Tabs value={activeTab} onValueChange={setActiveTab} className="flex-1 flex flex-col overflow-hidden">
                                <div className="px-6 pt-4 shrink-0">
                                    <TabsList className="w-full bg-muted/50 p-1.5 rounded-2xl border-2 border-border/40 h-auto">
                                        <TabsTrigger value="aura" className="flex-1 rounded-xl py-2.5 font-extrabold data-[state=active]:bg-card data-[state=active]:shadow-xl transition-all">
                                            <Bot className="w-4 h-4 mr-2" /> Aura (AI)
                                        </TabsTrigger>
                                        <TabsTrigger value="human" className="flex-1 rounded-xl py-2.5 font-extrabold data-[state=active]:bg-card data-[state=active]:shadow-xl transition-all">
                                            <User className="w-4 h-4 mr-2" /> Human Care
                                        </TabsTrigger>
                                    </TabsList>
                                </div>

                                <div className="flex-1 relative overflow-hidden">
                                    <TabsContent value="aura" className="h-full m-0 p-0 flex flex-col absolute inset-0">
                                        <ScrollArea className="flex-1 px-6">
                                            <div className="py-6 space-y-6">
                                                {messages.map((msg) => (
                                                    <div key={msg.id} className={cn("flex gap-3", msg.role === 'user' ? "flex-row-reverse" : "flex-row")}>
                                                        <div className={cn(
                                                            "w-8 h-8 rounded-lg flex items-center justify-center shrink-0 border shadow-sm",
                                                            msg.role === 'aura' ? "bg-primary/10 border-primary/20" : "bg-muted border-border"
                                                        )}>
                                                            {msg.role === 'aura' ? <Bot className="w-5 h-5 text-primary" /> : <User className="w-5 h-5 text-muted-foreground" />}
                                                        </div>
                                                        <div className={cn(
                                                            "p-4 rounded-[1.5rem] shadow-sm max-w-[80%] text-sm font-bold leading-relaxed",
                                                            msg.role === 'aura'
                                                                ? "bg-card border border-border/50 rounded-tl-none text-foreground"
                                                                : "bg-primary text-primary-foreground rounded-tr-none"
                                                        )}>
                                                            {msg.content}
                                                            <div className={cn("text-[8px] mt-1 opacity-50", msg.role === 'user' ? "text-right" : "text-left")}>
                                                                {msg.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                                            </div>
                                                        </div>
                                                    </div>
                                                ))}
                                                {isTyping && (
                                                    <div className="flex gap-3">
                                                        <div className="w-8 h-8 bg-primary/10 rounded-lg flex items-center justify-center border border-primary/20">
                                                            <Loader2 className="w-4 h-4 text-primary animate-spin" />
                                                        </div>
                                                        <div className="bg-card border border-border/50 p-4 rounded-[1.5rem] rounded-tl-none shadow-sm h-12 flex items-center gap-1">
                                                            <div className="w-1.5 h-1.5 bg-primary/40 rounded-full animate-bounce" />
                                                            <div className="w-1.5 h-1.5 bg-primary/40 rounded-full animate-bounce [animation-delay:0.2s]" />
                                                            <div className="w-1.5 h-1.5 bg-primary/40 rounded-full animate-bounce [animation-delay:0.4s]" />
                                                        </div>
                                                    </div>
                                                )}
                                                <div ref={scrollRef} />
                                            </div>
                                        </ScrollArea>
                                    </TabsContent>

                                    <TabsContent value="human" className="h-full m-0 p-0 flex flex-col absolute inset-0">
                                        <div className="flex-1 flex flex-col items-center justify-center text-center p-8 space-y-6 animate-in fade-in zoom-in-95 duration-300">
                                            <div className="w-24 h-24 bg-indigo-600/10 rounded-[2.5rem] flex items-center justify-center border-2 border-indigo-600/20 shadow-inner relative group">
                                                <div className="absolute inset-0 bg-indigo-600/5 rounded-[2.5rem] animate-ping" />
                                                <Headphones className="w-12 h-12 text-indigo-600 relative z-10 transition-transform group-hover:scale-110" />
                                            </div>
                                            <div className="space-y-2">
                                                <h3 className="text-xl font-black italic tracking-tighter">Institutional Support</h3>
                                                <p className="text-sm font-bold text-muted-foreground italic px-6 leading-relaxed">
                                                    A dedicated <span className="text-foreground">App Customer Care</span> officer is available for complex inquiries.
                                                </p>
                                            </div>
                                            <div className="bg-muted/30 p-4 rounded-2xl border border-border/40 w-full">
                                                <div className="flex justify-between items-center text-[10px] font-black uppercase tracking-widest text-muted-foreground mb-1">
                                                    <span>Queue Status</span>
                                                    <span className="text-success">Active</span>
                                                </div>
                                                <div className="h-1.5 w-full bg-muted rounded-full overflow-hidden">
                                                    <div className="h-full w-3/4 bg-primary animate-pulse" />
                                                </div>
                                                <p className="text-[10px] font-bold text-muted-foreground mt-2 italic text-left">Est. Wait Time: &lt; 2 minutes</p>
                                            </div>
                                            <Button className="w-full h-14 bg-indigo-600 hover:bg-indigo-700 shadow-xl shadow-indigo-600/20 rounded-2xl font-black text-lg transition-all hover:scale-[1.02] active:scale-95">
                                                Initialize Support Uplink
                                            </Button>
                                        </div>
                                    </TabsContent>
                                </div>
                            </Tabs>
                        </div>

                        <div className="p-6 bg-muted/30 border-t border-border/40 shrink-0">
                            <div className="relative group">
                                <input
                                    value={input}
                                    onChange={(e: React.ChangeEvent<HTMLInputElement>) => setInput(e.target.value)}
                                    onKeyDown={handleKeyPress}
                                    placeholder={activeTab === 'aura' ? "Interface with Aura..." : "Transmit message..."}
                                    className="w-full h-16 pl-6 pr-16 bg-background border-2 border-border/50 rounded-2xl font-bold focus:border-primary focus:ring-8 focus:ring-primary/5 transition-all outline-none text-lg placeholder:text-muted-foreground/30 shadow-inner"
                                />
                                <Button
                                    onClick={handleSend}
                                    disabled={!input.trim() || isTyping}
                                    className="absolute right-2 top-2 w-12 h-12 rounded-xl p-0 hover:scale-105 active:scale-90 transition-all shadow-lg bg-primary hover:bg-primary shadow-primary/20"
                                >
                                    <Send className="w-6 h-6" />
                                </Button>
                            </div>
                            <div className="flex items-center justify-center gap-2 mt-4 opacity-40">
                                <div className="w-1.5 h-1.5 bg-success rounded-full animate-pulse" />
                                <p className="text-[10px] font-black uppercase tracking-[0.3em] text-muted-foreground">End-to-End Encrypted</p>
                            </div>
                        </div>
                    </Card>
                </div>
            )}
        </>
    );
}
