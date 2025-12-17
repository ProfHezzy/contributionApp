import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ShieldCheck, PiggyBank, Users } from "lucide-react";

export default function Home() {
    return (
        <div className="flex flex-col min-h-screen">
            {/* Header */}
            <header className="px-4 lg:px-6 h-14 flex items-center border-b">
                <Link className="flex items-center justify-center font-bold text-xl text-primary" href="#">
                    ContribApp
                </Link>
                <nav className="ml-auto flex gap-4 sm:gap-6">
                    <Link className="text-sm font-medium hover:underline underline-offset-4" href="/login">
                        Login
                    </Link>
                    <Link className="text-sm font-medium hover:underline underline-offset-4" href="/register">
                        Register
                    </Link>
                </nav>
            </header>

            {/* Hero Section */}
            <main className="flex-1">
                <section className="w-full py-12 md:py-24 lg:py-32 xl:py-48 bg-gray-50 dark:bg-gray-900">
                    <div className="container px-4 md:px-6 mx-auto">
                        <div className="flex flex-col items-center space-y-4 text-center">
                            <div className="space-y-2">
                                <h1 className="text-3xl font-bold tracking-tighter sm:text-4xl md:text-5xl lg:text-6xl/none">
                                    Financial Growth, Together.
                                </h1>
                                <p className="mx-auto max-w-[700px] text-gray-500 md:text-xl dark:text-gray-400">
                                    Join secure contribution groups, automate your savings, and reach your financial goals faster with our trusted platform.
                                </p>
                            </div>
                            <div className="space-x-4">
                                <Link href="/register">
                                    <Button size="lg" className="h-11 px-8">Get Started</Button>
                                </Link>
                                <Link href="/login">
                                    <Button variant="outline" size="lg" className="h-11 px-8">Sign In</Button>
                                </Link>
                            </div>
                        </div>
                    </div>
                </section>

                {/* Features Section */}
                <section className="w-full py-12 md:py-24 lg:py-32 bg-white dark:bg-black">
                    <div className="container px-4 md:px-6 mx-auto">
                        <div className="grid grid-cols-1 gap-6 sm:grid-cols-3 lg:gap-12">
                            <div className="flex flex-col items-center space-y-4">
                                <div className="p-4 bg-primary/10 rounded-full text-primary">
                                    <ShieldCheck className="h-8 w-8" />
                                </div>
                                <h3 className="text-xl font-bold">Secure Transactions</h3>
                                <p className="text-center text-gray-500 dark:text-gray-400">
                                    Bank-grade security ensures your funds and personal data are always protected.
                                </p>
                            </div>
                            <div className="flex flex-col items-center space-y-4">
                                <div className="p-4 bg-primary/10 rounded-full text-primary">
                                    <Users className="h-8 w-8" />
                                </div>
                                <h3 className="text-xl font-bold">Community Groups</h3>
                                <p className="text-center text-gray-500 dark:text-gray-400">
                                    Join managed circles or create your own groups to save with friends and family.
                                </p>
                            </div>
                            <div className="flex flex-col items-center space-y-4">
                                <div className="p-4 bg-primary/10 rounded-full text-primary">
                                    <PiggyBank className="h-8 w-8" />
                                </div>
                                <h3 className="text-xl font-bold">Automated Savings</h3>
                                <p className="text-center text-gray-500 dark:text-gray-400">
                                    Set your contribution schedule and let us handle the rest. Never miss a payment.
                                </p>
                            </div>
                        </div>
                    </div>
                </section>
            </main>

            {/* Footer */}
            <footer className="flex flex-col gap-2 sm:flex-row py-6 w-full shrink-0 items-center px-4 md:px-6 border-t">
                <p className="text-xs text-gray-500 dark:text-gray-400">© 2025 ContribApp Inc. All rights reserved.</p>
                <nav className="sm:ml-auto flex gap-4 sm:gap-6">
                    <Link className="text-xs hover:underline underline-offset-4" href="#">
                        Terms of Service
                    </Link>
                    <Link className="text-xs hover:underline underline-offset-4" href="#">
                        Privacy
                    </Link>
                </nav>
            </footer>
        </div>
    );
}
