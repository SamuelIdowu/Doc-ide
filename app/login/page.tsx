"use client";

import Link from "next/link";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Terminal, Code2, RefreshCw, Users, ShieldCheck, Mail, Lock } from "lucide-react";

export default function LoginPage() {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        // Login logic here
        console.log("Login with:", email, password);
    };

    return (
        <div className="bg-background font-sans text-foreground antialiased min-h-screen">
            <div className="relative flex min-h-screen w-full flex-col overflow-x-hidden">
                <div className="layout-container flex h-full grow flex-col">
                    {/* Header/Top Nav */}
                    <header className="flex items-center justify-between whitespace-nowrap border-b border-border px-6 md:px-10 py-4 bg-background">
                        <div className="flex items-center gap-3">
                            <div className="flex items-center justify-center size-8 bg-primary rounded-lg text-primary-foreground">
                                <Terminal className="w-5 h-5" />
                            </div>
                            <h2 className="text-foreground text-lg font-bold leading-tight tracking-tight">DocIDE</h2>
                        </div>
                        <div>
                            <Link href="#" className="text-sm font-medium text-muted-foreground hover:text-primary transition-colors">Documentation</Link>
                        </div>
                    </header>
                    {/* Main Content */}
                    <div className="flex flex-1 items-center justify-center px-4 py-12 sm:px-6 lg:px-8">
                        <div className="w-full max-w-[440px] space-y-8">
                            {/* Title & Subtitle */}
                            <div className="text-center md:text-left">
                                <h1 className="text-foreground text-3xl md:text-4xl font-black leading-tight tracking-tight">
                                    Login to your account
                                </h1>
                                <p className="mt-2 text-muted-foreground text-base font-normal">
                                    Welcome back to your professional IDE environment.
                                </p>
                            </div>
                            {/* Social Login */}
                            <div className="mt-8">
                                <Button variant="outline" className="w-full h-14 rounded-xl gap-3 font-semibold shadow-sm border-border bg-card">
                                    <svg className="size-5" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                                        <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"></path>
                                        <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"></path>
                                        <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z" fill="#FBBC05"></path>
                                        <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"></path>
                                    </svg>
                                    <span className="truncate">Continue with Google</span>
                                </Button>
                            </div>
                            {/* Divider */}
                            <div className="relative py-2">
                                <div aria-hidden="true" className="absolute inset-0 flex items-center">
                                    <div className="w-full border-t border-border"></div>
                                </div>
                                <div className="relative flex justify-center text-sm font-bold uppercase tracking-wider">
                                    <span className="bg-background px-4 text-muted-foreground">or login with email</span>
                                </div>
                            </div>
                            {/* Form */}
                            <form onSubmit={handleSubmit} className="space-y-5">
                                <div className="space-y-2">
                                    <label className="text-sm font-semibold text-foreground" htmlFor="email">Email</label>
                                    <div className="relative">
                                        <Mail className="absolute left-4 top-4 w-5 h-5 text-muted-foreground" />
                                        <Input
                                            className="h-14 pl-12 rounded-xl border-border bg-muted/50"
                                            id="email"
                                            name="email"
                                            placeholder="name@company.com"
                                            required
                                            type="email"
                                            value={email}
                                            onChange={(e) => setEmail(e.target.value)}
                                        />
                                    </div>
                                </div>
                                <div className="space-y-2">
                                    <div className="flex items-center justify-between">
                                        <label className="text-sm font-semibold text-foreground" htmlFor="password">Password</label>
                                        <Link href="#" className="text-sm font-semibold text-primary hover:underline">Forgot password?</Link>
                                    </div>
                                    <div className="relative">
                                        <Lock className="absolute left-4 top-4 w-5 h-5 text-muted-foreground" />
                                        <Input
                                            className="h-14 pl-12 rounded-xl border-border bg-muted/50"
                                            id="password"
                                            name="password"
                                            placeholder="••••••••"
                                            required
                                            type="password"
                                            value={password}
                                            onChange={(e) => setPassword(e.target.value)}
                                        />
                                    </div>
                                </div>
                                <div className="flex items-center gap-2">
                                    <input className="h-4 w-4 rounded border-border text-primary focus:ring-primary accent-primary" id="remember-me" name="remember-me" type="checkbox" />
                                    <label className="text-sm text-muted-foreground cursor-pointer" htmlFor="remember-me">Remember me for 30 days</label>
                                </div>
                                <Button className="w-full h-14 rounded-xl text-base font-bold shadow-lg shadow-primary/20 bg-primary text-primary-foreground">
                                    Sign in to Workspace
                                </Button>
                            </form>
                            {/* Footer Link */}
                            <p className="text-center text-sm text-muted-foreground">
                                Don't have an account?{" "}
                                <Link href="/signup" className="font-bold text-primary hover:underline">Create an account</Link>
                            </p>
                        </div>
                    </div>
                    {/* Branding Section */}
                    <div className="hidden lg:fixed lg:inset-y-0 lg:right-0 lg:flex lg:w-1/2 lg:flex-col lg:items-center lg:justify-center bg-muted/30">
                        <div className="relative w-full h-full max-w-2xl flex items-center justify-center p-12">
                            <div className="absolute inset-0 bg-primary/5 rounded-full blur-3xl transform -translate-x-1/4 translate-y-1/4"></div>
                            <div className="z-10 text-center">
                                <div className="mb-8 inline-flex items-center justify-center size-24 bg-primary/10 rounded-2xl text-primary">
                                    <Code2 className="w-12 h-12" />
                                </div>
                                <h2 className="text-3xl font-bold text-foreground mb-4">Streamline your documentation workflow</h2>
                                <p className="text-lg text-muted-foreground">The first IDE specifically designed for technical writers and developers to build better docs together.</p>
                                <div className="mt-12 grid grid-cols-2 gap-4">
                                    <div className="p-4 bg-card rounded-xl shadow-sm border border-border text-left">
                                        <RefreshCw className="w-6 h-6 text-primary mb-2" />
                                        <h3 className="font-bold text-foreground">Live Preview</h3>
                                        <p className="text-sm text-muted-foreground">Real-time rendering of your MDX and documentation.</p>
                                    </div>
                                    <div className="p-4 bg-card rounded-xl shadow-sm border border-border text-left">
                                        <Users className="w-6 h-6 text-primary mb-2" />
                                        <h3 className="font-bold text-foreground">Team Collab</h3>
                                        <p className="text-sm text-muted-foreground">Built-in commenting and review system.</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
