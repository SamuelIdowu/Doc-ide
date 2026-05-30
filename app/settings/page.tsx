"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
    User,
    Key,
    BarChart3,
    Shield,
    Loader2,
    Terminal,
    Code,
    Database,
    Settings,
    Bell,
    CircleHelp,
    Camera,
    Info,
    ChevronRight,
    Search,
    LayoutGrid,
    LogOut,
    Plus,
    Zap
} from "lucide-react";
import Link from "next/link";
import { toast } from "sonner";
import { cn } from "@/utils/helpers";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Textarea } from "@/components/ui/textarea";

type SettingsSection = "profile" | "api" | "limits" | "account";

export default function SettingsPage() {
    const [activeSection, setActiveSection] = useState<SettingsSection>("profile");
    const [profile, setProfile] = useState<{ id: string; display_name?: string } | null>(null);
    const [displayName, setDisplayName] = useState("");
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        const fetchProfile = async () => {
            try {
                const res = await fetch("/api/user/profile");
                const data = await res.json();
                if (res.ok) {
                    setProfile(data.data);
                    setDisplayName(data.data?.display_name || "");
                }
            } catch (error) {
                console.error("Failed to fetch profile:", error);
                toast.error("Failed to load profile");
            } finally {
                setLoading(false);
            }
        };
        fetchProfile();
    }, []);

    const handleSave = async () => {
        setSaving(true);
        try {
            const res = await fetch("/api/user/profile", {
                method: "PATCH",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ display_name: displayName }),
            });
            if (res.ok) {
                toast.success("Profile updated successfully");
            } else {
                const data = await res.json();
                toast.error(data.error || "Failed to update profile");
            }
        } catch (error) {
            toast.error("An error occurred while saving");
        } finally {
            setSaving(false);
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-background flex items-center justify-center">
                <Loader2 className="w-8 h-8 text-primary animate-spin" />
            </div>
        );
    }

    return (
        <div className="flex h-full min-h-screen w-full overflow-x-hidden bg-background font-sans text-foreground">
            {/* Side Navigation */}
            <aside className="w-64 border-r border-border bg-sidebar flex flex-col fixed h-full transition-colors duration-200 z-20 shadow-xl">
                <div className="p-6 flex items-center gap-3">
                    <div className="size-9 bg-primary rounded-xl flex items-center justify-center text-primary-foreground shadow-lg shadow-primary/20 rotate-3">
                        <Terminal size={22} />
                    </div>
                    <Link href="/dashboard">
                        <h1 className="text-xl font-black tracking-tighter text-sidebar-foreground uppercase leading-none hover:text-primary transition-colors">DocIDE</h1>
                    </Link>
                </div>

                <nav className="flex-1 px-4 py-6 flex flex-col gap-1.5">
                    <Button
                        variant={activeSection === "profile" ? "secondary" : "ghost"}
                        onClick={() => setActiveSection("profile")}
                        className={cn(
                            "w-full justify-start gap-3 h-11 px-4 rounded-xl font-bold transition-all",
                            activeSection === "profile" ? "bg-primary/10 text-primary hover:bg-primary/15" : "text-sidebar-foreground/60"
                        )}
                    >
                        <User size={18} />
                        <span>Profile Settings</span>
                    </Button>
                    <Button
                        variant={activeSection === "api" ? "secondary" : "ghost"}
                        onClick={() => setActiveSection("api")}
                        className={cn(
                            "w-full justify-start gap-3 h-11 px-4 rounded-xl font-bold transition-all",
                            activeSection === "api" ? "bg-primary/10 text-primary hover:bg-primary/15" : "text-sidebar-foreground/60"
                        )}
                    >
                        <Code size={18} />
                        <span>API Usage</span>
                    </Button>
                    <Button
                        variant={activeSection === "limits" ? "secondary" : "ghost"}
                        onClick={() => setActiveSection("limits")}
                        className={cn(
                            "w-full justify-start gap-3 h-11 px-4 rounded-xl font-bold transition-all",
                            activeSection === "limits" ? "bg-primary/10 text-primary hover:bg-primary/15" : "text-sidebar-foreground/60"
                        )}
                    >
                        <Database size={18} />
                        <span>Workspace Limits</span>
                    </Button>
                    <Button
                        variant={activeSection === "account" ? "secondary" : "ghost"}
                        onClick={() => setActiveSection("account")}
                        className={cn(
                            "w-full justify-start gap-3 h-11 px-4 rounded-xl font-bold transition-all",
                            activeSection === "account" ? "bg-primary/10 text-primary hover:bg-primary/15" : "text-sidebar-foreground/60"
                        )}
                    >
                        <Settings size={18} />
                        <span>Account Security</span>
                    </Button>
                </nav>

                <div className="p-6 border-t border-sidebar-border bg-sidebar/50">
                    <div className="flex items-center gap-4">
                        <Avatar className="size-11 border-2 border-primary/20 shadow-md">
                            <AvatarImage src="https://lh3.googleusercontent.com/aida-public/AB6AXuBCRj4FDHhmiViEC67Mz-7YdNlJlZUxGX59LKUu3XxlCORJDrUARqt8iJm1rc77-LzpNmOM63DNupLERG_DbEZtGVal_JEOH7WIT7YqcZ6Hw_ypls-NrRthkk41QHeESTkWGEO9_xj5QLsdCcbeINhJA305q30AsZNgVo5H4vPy7DUvmW8qZ7l030rYfOV7fatwyv7MnrZQZsTAC8C5HFXI2kV4BeOoFVDcx4CffIj_qOAdUCnE1qLA67sIrz2ZQ7EV8VwjCodZ_ow" />
                            <AvatarFallback>JD</AvatarFallback>
                        </Avatar>
                        <div className="overflow-hidden">
                            <p className="text-sm font-black truncate text-sidebar-foreground">{displayName || "User"}</p>
                            <div className="flex items-center gap-1.5 mt-0.5">
                                <Badge variant="secondary" className="bg-primary/10 text-primary border-none text-[9px] h-4 font-black tracking-widest px-1.5 uppercase">Pro Plan</Badge>
                            </div>
                        </div>
                    </div>
                </div>
            </aside>

            {/* Main Content */}
            <main className="flex-1 ml-64 min-h-screen flex flex-col relative z-10 bg-background">
                {/* Top Header */}
                <header className="h-16 border-b border-border bg-background/80 backdrop-blur-md flex items-center justify-between px-8 sticky top-0 z-10">
                    <div className="flex items-center gap-3">
                        <Link href="/dashboard" className="p-2 -ml-2 rounded-xl hover:bg-muted text-muted-foreground transition-all border border-transparent hover:border-border">
                            <LayoutGrid size={20} />
                        </Link>
                        <span className="text-muted-foreground font-bold uppercase tracking-widest text-[10px]">Settings</span>
                        <ChevronRight size={14} className="text-border" />
                        <span className="font-black capitalize text-sm tracking-tight">{activeSection}</span>
                    </div>
                    <div className="flex items-center gap-2">
                        <Button variant="ghost" size="icon" className="text-muted-foreground hover:text-primary rounded-xl h-10 w-10">
                            <Bell size={20} />
                        </Button>
                        <Button variant="ghost" size="icon" className="text-muted-foreground hover:text-primary rounded-xl h-10 w-10">
                            <CircleHelp size={20} />
                        </Button>
                    </div>
                </header>

                <div className="p-10 max-w-5xl w-full mx-auto animate-in fade-in slide-in-from-bottom-4 duration-500">
                    {activeSection === "profile" && (
                        <>
                            <div className="mb-10">
                                <h2 className="text-4xl font-black text-foreground tracking-tighter">Profile Settings</h2>
                                <p className="text-muted-foreground mt-2 font-medium">Update your personal information and manage your developer profile across all workspaces.</p>
                            </div>

                            <section className="bg-card rounded-3xl border border-border p-8 mb-10 shadow-sm overflow-hidden relative">
                                <div className="flex flex-col md:flex-row gap-10 items-start">
                                    <div className="relative group shrink-0">
                                        <div className="size-40 rounded-3xl border-4 border-border overflow-hidden shadow-2xl bg-muted transition-transform group-hover:scale-[1.02] duration-300">
                                            <img className="w-full h-full object-cover" src="https://lh3.googleusercontent.com/aida-public/AB6AXuBCRj4FDHhmiViEC67Mz-7YdNlJlZUxGX59LKUu3XxlCORJDrUARqt8iJm1rc77-LzpNmOM63DNupLERG_DbEZtGVal_JEOH7WIT7YqcZ6Hw_ypls-NrRthkk41QHeESTkWGEO9_xj5QLsdCcbeINhJA305q30AsZNgVo5H4vPy7DUvmW8qZ7l030rYfOV7fatwyv7MnrZQZsTAC8C5HFXI2kV4BeOoFVDcx4CffIj_qOAdUCnE1qLA67sIrz2ZQ7EV8VwjCodZ_ow" alt="Profile" />
                                        </div>
                                        <button className="absolute -bottom-2 -right-2 size-12 bg-primary text-primary-foreground rounded-2xl flex items-center justify-center border-4 border-background shadow-xl hover:scale-110 active:scale-95 transition-all">
                                            <Camera size={20} />
                                        </button>
                                    </div>
                                    <div className="flex-1 space-y-6 w-full">
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                            <div className="flex flex-col gap-2">
                                                <label className="text-[11px] font-black text-muted-foreground uppercase tracking-widest">Full Name</label>
                                                <Input
                                                    className="w-full h-12 rounded-xl border border-border bg-muted/50 focus-visible:ring-primary/20 focus-visible:border-primary transition-all font-bold"
                                                    value={displayName}
                                                    onChange={(e) => setDisplayName(e.target.value)}
                                                />
                                            </div>
                                            <div className="flex flex-col gap-2">
                                                <label className="text-[11px] font-black text-muted-foreground uppercase tracking-widest">Email Address</label>
                                                <Input
                                                    disabled
                                                    className="w-full h-12 rounded-xl border border-border bg-muted opacity-60 cursor-not-allowed font-medium"
                                                    value="alex.rivera@docide.com"
                                                />
                                            </div>
                                        </div>
                                        <div className="flex flex-col gap-2">
                                            <label className="text-[11px] font-black text-muted-foreground uppercase tracking-widest">Developer Bio</label>
                                            <Textarea
                                                className="w-full rounded-xl border border-border bg-muted/50 focus-visible:ring-primary/20 focus-visible:border-primary transition-all resize-none text-sm font-medium p-4"
                                                rows={4}
                                                defaultValue="Senior Full Stack Developer specializing in AI integrations and cloud architecture. Building the future of documentation."
                                            />
                                        </div>
                                    </div>
                                </div>
                                <div className="mt-8 pt-8 border-t border-border/50 flex justify-end gap-3">
                                    <Button
                                        variant="ghost"
                                        className="px-6 h-11 rounded-xl font-bold text-muted-foreground hover:bg-muted transition-colors"
                                    >
                                        Discard Changes
                                    </Button>
                                    <Button
                                        onClick={handleSave}
                                        disabled={saving}
                                        className="px-8 h-11 rounded-xl font-black bg-primary text-primary-foreground hover:bg-primary/90 transition-all shadow-xl shadow-primary/20 active:scale-95"
                                    >
                                        {saving ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Zap size={16} className="mr-2 fill-current" />}
                                        Save Profile
                                    </Button>
                                </div>
                                {/* Visual Accent */}
                                <div className="absolute top-0 right-0 size-32 bg-primary/5 rounded-full -mr-16 -mt-16 blur-3xl pointer-events-none" />
                            </section>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                <section className="bg-card rounded-3xl border border-border p-8 shadow-sm group">
                                    <div className="flex items-center justify-between mb-6">
                                        <h3 className="font-black text-xs uppercase tracking-widest flex items-center gap-3">
                                            <div className="size-8 rounded-lg bg-primary/10 flex items-center justify-center text-primary">
                                                <BarChart3 size={18} />
                                            </div>
                                            API Quota
                                        </h3>
                                        <Badge variant="secondary" className="bg-green-500/10 text-green-500 border-none px-2 py-1 h-5 text-[9px] font-black uppercase tracking-widest">
                                            RESET IN 12 DAYS
                                        </Badge>
                                    </div>
                                    <div className="space-y-6">
                                        <div>
                                            <div className="flex justify-between text-xs mb-2.5">
                                                <span className="text-muted-foreground font-bold uppercase tracking-tighter">Tokens Consumed</span>
                                                <span className="font-black text-primary">78,420 / 100k</span>
                                            </div>
                                            <Progress value={78.4} className="h-2.5 bg-muted transition-all" />
                                        </div>
                                        <div className="p-4 bg-primary/5 border border-primary/10 rounded-2xl flex items-start gap-3">
                                            <Info className="text-primary mt-0.5" size={16} />
                                            <p className="text-[12px] text-muted-foreground font-medium leading-relaxed">
                                                Your consumption is currently at <span className="text-primary font-bold">78%</span>.
                                                Consider upgrading to the <Link href="#" className="font-bold underline decoration-primary/30">Enterprise Plan</Link> for unlimited inference.
                                            </p>
                                        </div>
                                    </div>
                                </section>

                                <section className="bg-card rounded-3xl border border-border p-8 shadow-sm group">
                                    <div className="flex items-center justify-between mb-6">
                                        <h3 className="font-black text-xs uppercase tracking-widest flex items-center gap-3">
                                            <div className="size-8 rounded-lg bg-primary/10 flex items-center justify-center text-primary">
                                                <Database size={18} />
                                            </div>
                                            Workspace
                                        </h3>
                                        <Button variant="link" className="text-[10px] font-black text-primary h-auto p-0 uppercase tracking-widest decoration-2 underline-offset-4">Upgrade Plan</Button>
                                    </div>
                                    <div className="space-y-4 text-sm font-bold">
                                        <div className="flex justify-between items-center py-2.5 border-b border-border/50">
                                            <span className="text-muted-foreground font-medium capitalize">Project Capacity</span>
                                            <span className="text-foreground">12 / 20</span>
                                        </div>
                                        <div className="flex justify-between items-center py-2.5 border-b border-border/50">
                                            <span className="text-muted-foreground font-medium capitalize">Team Collaborators</span>
                                            <span className="text-foreground">4 / 5</span>
                                        </div>
                                        <div className="flex justify-between items-center py-2.5">
                                            <span className="text-muted-foreground font-medium capitalize">Cloud Storage</span>
                                            <span className="text-foreground">4.2 GB / 10 GB</span>
                                        </div>
                                    </div>
                                </section>
                            </div>
                        </>
                    )}

                    {activeSection === "api" && (
                        <>
                            <div className="mb-10">
                                <h2 className="text-4xl font-black text-foreground tracking-tighter">API Management</h2>
                                <p className="text-muted-foreground mt-2 font-medium">Securely manage your API keys and configure automated inference triggers.</p>
                            </div>
                            <section className="bg-card rounded-3xl border border-border p-8 shadow-sm">
                                <div className="space-y-6">
                                    <div className="p-6 bg-muted/50 border border-border rounded-2xl flex items-center justify-between group hover:border-primary/30 transition-all">
                                        <div className="flex items-center gap-4">
                                            <div className="size-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary">
                                                <Key size={20} />
                                            </div>
                                            <div className="flex flex-col gap-0.5">
                                                <span className="text-sm font-black text-foreground">Gemini Pro Production Key</span>
                                                <span className="text-[11px] text-muted-foreground font-mono tracking-widest bg-muted px-2 py-0.5 rounded mt-1">GMI_PRO_••••••••••••92K</span>
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <Button variant="outline" size="sm" className="bg-background border-border rounded-xl h-9 px-4 font-bold">Copy</Button>
                                            <Button variant="ghost" size="sm" className="text-red-500 hover:text-red-700 hover:bg-red-500/10 rounded-xl h-9 px-4 font-bold">Revoke</Button>
                                        </div>
                                    </div>
                                    <Button variant="outline" className="w-full border-2 border-dashed border-border hover:border-primary/50 hover:bg-primary/5 transition-all group rounded-2xl flex gap-3 h-16">
                                        <Plus size={20} className="text-muted-foreground group-hover:text-primary transition-colors" />
                                        <span className="font-black uppercase tracking-widest text-xs text-muted-foreground group-hover:text-primary transition-colors">Generate New API Key</span>
                                    </Button>
                                </div>
                            </section>
                        </>
                    )}

                    {activeSection === "limits" && (
                        <>
                            <div className="mb-10 text-center py-20 animate-in fade-in duration-700">
                                <div className="size-20 bg-muted rounded-3xl flex items-center justify-center text-muted-foreground mx-auto mb-6 border border-border shadow-sm">
                                    <Database size={40} strokeWidth={1.5} />
                                </div>
                                <h2 className="text-2xl font-black text-foreground tracking-tight">Workspace Quotas</h2>
                                <p className="text-muted-foreground mt-2 max-w-sm mx-auto font-medium leading-relaxed">Workspace limit configurations are handled by your organization administrator. Contact IT for increased capacity.</p>
                                <Button className="mt-8 rounded-xl font-bold px-8">Contact Admin</Button>
                            </div>
                        </>
                    )}

                    {activeSection === "account" && (
                        <>
                            <div className="mb-10">
                                <h2 className="text-4xl font-black text-foreground tracking-tighter">Security Vault</h2>
                                <p className="text-muted-foreground mt-2 font-medium">Protect your intellectual property with enterprise-grade security protocols.</p>
                            </div>
                            <section className="bg-card rounded-3xl border border-border p-8 shadow-sm space-y-4">
                                <div className="flex items-center justify-between p-6 border border-border rounded-2xl hover:bg-muted/50 transition-colors">
                                    <div className="flex items-center gap-5">
                                        <div className="size-12 bg-primary/10 rounded-2xl flex items-center justify-center text-primary shadow-sm">
                                            <Shield size={24} />
                                        </div>
                                        <div>
                                            <p className="text-sm font-black text-foreground">Two-Factor Authentication</p>
                                            <p className="text-xs text-muted-foreground font-medium mt-0.5">Secure your account with 2FA verification via Google Authenticator.</p>
                                        </div>
                                    </div>
                                    <div className="relative inline-flex items-center cursor-pointer">
                                        <input type="checkbox" className="sr-only peer" defaultChecked />
                                        <div className="w-12 h-7 bg-muted peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-primary-foreground after:content-[''] after:absolute after:top-[4px] after:left-[4px] after:bg-primary-foreground after:border-border after:border after:rounded-full after:h-[19px] after:w-[19px] after:transition-all peer-checked:bg-primary shadow-inner"></div>
                                    </div>
                                </div>

                                <div className="flex items-center justify-between p-6 border border-border rounded-2xl hover:bg-muted/50 transition-colors">
                                    <div className="flex items-center gap-5">
                                        <div className="size-12 bg-red-500/10 rounded-2xl flex items-center justify-center text-red-500">
                                            <LogOut size={24} />
                                        </div>
                                        <div>
                                            <p className="text-sm font-black text-red-500">Global Sign Out</p>
                                            <p className="text-xs text-muted-foreground font-medium mt-0.5">Logout from all active devices and browser sessions.</p>
                                        </div>
                                    </div>
                                    <Button variant="outline" className="border-red-200 dark:border-red-900/10 text-red-500 hover:bg-red-500/10 rounded-xl font-bold">Sign Out Everywhere</Button>
                                </div>
                            </section>
                        </>
                    )}
                </div>
            </main>
        </div>
    );
}
