import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ShieldCheck, PiggyBank, Users, ArrowRight, CheckCircle2, Globe, TrendingUp, Lock } from "lucide-react";

export default function Home() {
    return (
        <div className="flex flex-col min-h-screen bg-background">
            {/* Navigation */}
            <header className="sticky top-0 z-50 w-full border-b bg-background/80 backdrop-blur-md">
                <div className="container mx-auto px-4 h-20 flex items-center justify-between">
                    <Link className="flex items-center gap-2 group" href="/">
                        <div className="w-10 h-10 bg-primary rounded-xl flex items-center justify-center transition-transform group-hover:scale-110">
                            <TrendingUp className="text-primary-foreground w-6 h-6" />
                        </div>
                        <span className="font-bold text-2xl tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-foreground to-foreground/70">
                            ContribApp
                        </span>
                    </Link>

                    <nav className="hidden md:flex items-center gap-8">
                        <Link className="text-sm font-semibold text-muted-foreground hover:text-primary transition-colors" href="#features">Features</Link>
                        <Link className="text-sm font-semibold text-muted-foreground hover:text-primary transition-colors" href="#groups">Groups</Link>
                        <Link className="text-sm font-semibold text-muted-foreground hover:text-primary transition-colors" href="#security">Security</Link>
                    </nav>

                    <div className="flex items-center gap-4">
                        <Link href="/login">
                            <Button variant="ghost" className="font-semibold px-6 hover:bg-muted transition-all">Sign In</Button>
                        </Link>
                        <Link href="/register">
                            <Button className="font-semibold px-6 shadow-lg shadow-primary/20 hover:scale-105 transition-all">Get Started</Button>
                        </Link>
                    </div>
                </div>
            </header>

            <main className="flex-1">
                {/* Hero Section */}
                <section className="relative overflow-hidden pt-20 pb-24 md:pt-32 md:pb-40">
                    <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-full -z-10">
                        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-primary/5 rounded-full blur-[120px]" />
                        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-info/5 rounded-full blur-[120px]" />
                    </div>

                    <div className="container mx-auto px-4 text-center">
                        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 text-primary text-sm font-bold mb-8 animate-fade-in">
                            <Globe className="w-4 h-4" />
                            <span>Global Enterprise Financial Network</span>
                        </div>

                        <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight mb-8 max-w-4xl mx-auto leading-[1.1]">
                            Financial Growth, <span className="text-primary">Mastered Together.</span>
                        </h1>

                        <p className="max-w-2xl mx-auto text-lg md:text-xl text-muted-foreground mb-12 leading-relaxed">
                            Experience the next generation of social finance. Secure, transparent, and community-driven contribution groups designed for modern wealth building.
                        </p>

                        <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                            <Link href="/register">
                                <Button size="lg" className="h-14 px-10 text-lg font-bold rounded-2xl shadow-xl shadow-primary/20 transition-all hover:-translate-y-1">
                                    Start Your Circle <ArrowRight className="ml-2 w-5 h-5" />
                                </Button>
                            </Link>
                            <Link href="/demo">
                                <Button size="lg" variant="outline" className="h-14 px-10 text-lg font-bold rounded-2xl border-2 transition-all hover:bg-muted">
                                    View Live Demo
                                </Button>
                            </Link>
                        </div>

                        {/* Social Proof / Stats */}
                        <div className="mt-20 grid grid-cols-2 md:grid-cols-4 gap-8 max-w-4xl mx-auto pt-10 border-t border-border/50">
                            {[
                                { label: "Active Users", value: "250K+" },
                                { label: "Total Contributed", value: "$4.2B+" },
                                { label: "Security Rating", value: "AAA+" },
                                { label: "Global Nodes", value: "48" },
                            ].map((stat) => (
                                <div key={stat.label} className="text-center">
                                    <div className="text-2xl md:text-3xl font-bold mb-1">{stat.value}</div>
                                    <div className="text-sm text-muted-foreground font-semibold uppercase tracking-wider">{stat.label}</div>
                                </div>
                            ))}
                        </div>
                    </div>
                </section>

                {/* Core Pillars */}
                <section id="features" className="py-24 bg-muted/30">
                    <div className="container mx-auto px-4 text-center mb-16">
                        <h2 className="text-3xl md:text-5xl font-bold mb-6">Designed for Trust & Scale</h2>
                        <p className="text-muted-foreground text-lg max-w-2xl mx-auto font-medium">
                            Built on enterprise-grade infrastructure to provide the most reliable social finance experience on the globe.
                        </p>
                    </div>

                    <div className="container mx-auto px-4 grid grid-cols-1 md:grid-cols-3 gap-8">
                        {[
                            {
                                icon: <ShieldCheck className="w-10 h-10" />,
                                title: "Institutional Security",
                                desc: "End-to-end encryption and multi-sig wallet architecture ensure your capital is always protected.",
                                color: "primary"
                            },
                            {
                                icon: <Users className="w-10 h-10" />,
                                title: "Smart Group Logic",
                                desc: "Automated rotation, member verification, and smart notifications keep your circles running smoothly.",
                                color: "info"
                            },
                            {
                                icon: <PiggyBank className="w-10 h-10" />,
                                title: "Yield Optimization",
                                desc: "Put your idle funds to work with automated treasury management and secure liquidity pools.",
                                color: "success"
                            }
                        ].map((pillar) => (
                            <div key={pillar.title} className="glass-card p-10 rounded-3xl transition-all hover:-translate-y-2 group">
                                <div className={`w-20 h-20 rounded-2xl bg-${pillar.color}/10 text-${pillar.color} flex items-center justify-center mb-8 transition-transform group-hover:rotate-6`}>
                                    {pillar.icon}
                                </div>
                                <h3 className="text-2xl font-bold mb-4">{pillar.title}</h3>
                                <p className="text-muted-foreground leading-relaxed font-medium">{pillar.desc}</p>
                            </div>
                        ))}
                    </div>
                </section>

                {/* Trust/Compliance Section */}
                <section id="security" className="py-24">
                    <div className="container mx-auto px-4">
                        <div className="glass-card rounded-[3rem] overflow-hidden grid md:grid-cols-2 gap-12 p-8 md:p-20">
                            <div className="space-y-8">
                                <h2 className="text-3xl md:text-5xl font-extrabold leading-tight">
                                    Bank-Grade Compliance <br />
                                    <span className="text-primary">Without the Friction.</span>
                                </h2>
                                <p className="text-lg text-muted-foreground font-medium">
                                    We adhere to the strictest global financial regulations while maintaining a seamless user experience.
                                </p>
                                <ul className="space-y-4">
                                    {[
                                        "Automated KYC/AML verification",
                                        "Biometric multi-factor authentication",
                                        "Real-time fraud monitoring systems",
                                        "256-bit AES institutional encryption"
                                    ].map((item) => (
                                        <li key={item} className="flex items-center gap-3 text-foreground font-bold italic">
                                            <CheckCircle2 className="text-primary w-6 h-6 shrink-0" />
                                            {item}
                                        </li>
                                    ))}
                                </ul>
                            </div>
                            <div className="relative">
                                <div className="absolute inset-0 bg-gradient-to-tr from-primary/20 to-transparent rounded-3xl -rotate-3" />
                                <div className="relative h-full min-h-[400px] bg-card border rounded-3xl flex items-center justify-center p-12 overflow-hidden">
                                    <div className="space-y-6 w-full opacity-60">
                                        <div className="h-6 w-1/2 bg-muted rounded-full animate-pulse" />
                                        <div className="h-20 w-full bg-muted rounded-2xl animate-pulse" />
                                        <div className="h-20 w-full bg-muted rounded-2xl animate-pulse" />
                                        <div className="h-10 w-3/4 bg-primary/20 rounded-full animate-pulse" />
                                    </div>
                                    <Lock className="absolute w-24 h-24 text-primary animate-bounce shadow-2xl" />
                                </div>
                            </div>
                        </div>
                    </div>
                </section>
            </main>

            {/* Footer */}
            <footer className="border-t bg-muted/50 py-20">
                <div className="container mx-auto px-4 grid grid-cols-2 lg:grid-cols-4 gap-12 mb-20">
                    <div className="col-span-2 lg:col-span-1 space-y-6">
                        <Link className="flex items-center gap-2" href="/">
                            <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
                                <TrendingUp className="text-primary-foreground w-4 h-4" />
                            </div>
                            <span className="font-bold text-xl tracking-tight">ContribApp</span>
                        </Link>
                        <p className="text-muted-foreground font-medium">
                            Redefining financial freedom through community intelligence and secure technology.
                        </p>
                    </div>
                    <div>
                        <h4 className="font-bold mb-6">Product</h4>
                        <ul className="space-y-4 text-muted-foreground font-medium">
                            <li><Link href="#">Features</Link></li>
                            <li><Link href="#">Groups</Link></li>
                            <li><Link href="#">Security</Link></li>
                        </ul>
                    </div>
                    <div>
                        <h4 className="font-bold mb-6">Company</h4>
                        <ul className="space-y-4 text-muted-foreground font-medium">
                            <li><Link href="#">About Us</Link></li>
                            <li><Link href="#">Careers</Link></li>
                            <li><Link href="#">Compliance</Link></li>
                        </ul>
                    </div>
                    <div>
                        <h4 className="font-bold mb-6">Support</h4>
                        <ul className="space-y-4 text-muted-foreground font-medium">
                            <li><Link href="#">Help Center</Link></li>
                            <li><Link href="#">Legal</Link></li>
                            <li><Link href="#">Contact</Link></li>
                        </ul>
                    </div>
                </div>
                <div className="container mx-auto px-4 pt-10 border-t flex flex-col md:flex-row items-center justify-between gap-6">
                    <p className="text-sm text-muted-foreground font-medium">© 2025 ContribApp Inc. Globally Compliant Financial Solutions.</p>
                    <div className="flex gap-8 text-sm text-muted-foreground font-semibold">
                        <Link className="hover:text-primary" href="#">Terms</Link>
                        <Link className="hover:text-primary" href="#">Privacy</Link>
                        <Link className="hover:text-primary" href="#">Cookies</Link>
                    </div>
                </div>
            </footer>
        </div>
    );
}
