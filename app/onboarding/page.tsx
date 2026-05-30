"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
    Plus,
    ArrowRight,
    FileText,
    Terminal,
    GraduationCap,
    File,
    CheckCircle,
    Layers,
    Sparkles
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { cn } from "@/utils/helpers";
import { supabase } from "@/lib/supabase";

const templates = [
    {
        id: "prd",
        name: "Product Requirement Doc",
        description: "Define features, goals, and user stories.",
        icon: FileText,
        color: "text-primary"
    },
    {
        id: "tech-spec",
        name: "Technical Spec",
        description: "Detail architecture, API design, and constraints.",
        icon: Terminal,
        color: "text-indigo-500"
    },
    {
        id: "research",
        name: "Research Paper",
        description: "Structured for academic citations and data analysis.",
        icon: GraduationCap,
        color: "text-amber-500"
    },
    {
        id: "blank",
        name: "Blank Workspace",
        description: "Start with a clean slate and build your own structure.",
        icon: File,
        color: "text-muted-foreground"
    }
];

export default function OnboardingPage() {
    const [selectedTemplate, setSelectedTemplate] = useState("tech-spec");
    const [isSubmitting, setIsSubmitting] = useState(false);
    const router = useRouter();

    const handleCreate = async () => {
        setIsSubmitting(true);
        try {
            const templateData = templates.find(t => t.id === selectedTemplate);
            const { data: { session } } = await supabase.auth.getSession();
            const res = await fetch("/api/workspaces", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    ...(session?.access_token ? { "Authorization": `Bearer ${session.access_token}` } : {})
                },
                body: JSON.stringify({
                    name: `My ${templateData?.name || "New Workspace"}`,
                    template: selectedTemplate
                }),
            });

            if (res.ok) {
                const { data } = await res.json();
                router.push(`/workspace/${data.id}`);
            } else {
                console.error("Failed to create workspace");
            }
        } catch (error) {
            console.error("Error creating workspace:", error);
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="bg-background text-foreground font-sans min-h-screen">
            <div className="relative flex min-h-screen w-full flex-col overflow-x-hidden">
                <div className="layout-container flex h-full grow flex-col">
                    {/* Navigation Header */}
                    <header className="flex items-center justify-between border-b border-border px-6 py-4 lg:px-20 bg-card/50 backdrop-blur-sm sticky top-0 z-50">
                        <div className="flex items-center gap-3">
                            <div className="text-primary">
                                <Sparkles className="w-8 h-8" />
                            </div>
                            <h2 className="text-xl font-bold tracking-tight uppercase">DocIDE</h2>
                        </div>
                        <div className="flex items-center gap-4">
                            <div className="hidden sm:block text-right">
                                <p className="text-sm font-semibold">Alex Rivera</p>
                                <p className="text-xs text-muted-foreground">Free Plan</p>
                            </div>
                            <Avatar className="size-10 border-2 border-primary/20">
                                <AvatarImage src="https://lh3.googleusercontent.com/aida-public/AB6AXuC3aWB6EHR_4qJhoca7N_7dLUphHVVBjyscIQDk6AVwiDBZoYnh2QK4bFTMgi1RYBiw11CEfMpwnmGMIxARhfFdrBO_fs7gyUKwuPqXEYlRQp5f5ioSxCoZflfHF2G0ryli9OoBChv6tm3vB0TVKy7S5AEK93CidG8TTgjcwHtR_PMKiidqQWcdNmdATKDopFgVgVudOIhkM57Lk_7QSQPzwEQgfUp7RO17QUT47uUZ_cS_riFSzVHgpgdbWkBIwAYEAig_Kgr4kzc" />
                                <AvatarFallback>AR</AvatarFallback>
                            </Avatar>
                        </div>
                    </header>

                    <main className="flex flex-1 items-center justify-center p-6 lg:p-12">
                        <div className="max-w-4xl w-full text-center">
                            {/* Title Section */}
                            <div className="mb-12">
                                <h1 className="text-4xl md:text-6xl font-black tracking-tighter mb-4">What are you writing?</h1>
                                <p className="text-muted-foreground text-lg max-w-2xl mx-auto font-medium">
                                    Select a template to jumpstart your project. You can always change this later.
                                </p>
                            </div>

                            {/* Template Grid */}
                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-10">
                                {templates.map((template) => {
                                    const Icon = template.icon;
                                    const isSelected = selectedTemplate === template.id;
                                    return (
                                        <div
                                            key={template.id}
                                            onClick={() => setSelectedTemplate(template.id)}
                                            className={cn(
                                                "group relative flex flex-col gap-4 p-5 rounded-2xl border-2 transition-all cursor-pointer text-left h-full",
                                                isSelected
                                                    ? "border-primary bg-primary/5 shadow-lg shadow-primary/5"
                                                    : "border-border bg-card hover:border-primary/50 hover:shadow-md"
                                            )}
                                        >
                                            {isSelected && (
                                                <div className="absolute top-3 right-3 text-primary">
                                                    <CheckCircle className="w-5 h-5 fill-primary text-primary-foreground" />
                                                </div>
                                            )}
                                            <div className={cn(
                                                "size-12 rounded-xl flex items-center justify-center transition-colors",
                                                isSelected
                                                    ? "bg-primary text-primary-foreground"
                                                    : "bg-primary/10 text-primary group-hover:bg-primary group-hover:text-primary-foreground"
                                            )}>
                                                <Icon className="w-7 h-7" />
                                            </div>
                                            <div>
                                                <h3 className="font-bold text-lg mb-1 leading-tight">{template.name}</h3>
                                                <p className="text-xs text-muted-foreground font-medium leading-normal">{template.description}</p>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>

                            {/* Footer Controls */}
                            <div className="flex flex-col items-center gap-6">
                                <Button
                                    onClick={handleCreate}
                                    disabled={isSubmitting}
                                    className="w-full max-w-md h-16 bg-primary hover:bg-primary/90 text-primary-foreground font-bold rounded-2xl shadow-xl shadow-primary/20 flex items-center justify-center gap-3 transition-all active:scale-95 text-lg"
                                >
                                    <span>{isSubmitting ? "Creating..." : "Create Workspace"}</span>
                                    <ArrowRight className="w-5 h-5" />
                                </Button>
                                <Link
                                    href="/dashboard"
                                    className="text-muted-foreground hover:text-primary underline text-sm font-bold transition-colors uppercase tracking-widest"
                                >
                                    I'll choose later, take me to my dashboard
                                </Link>
                            </div>
                        </div>
                    </main>

                    {/* Bottom decorative element */}
                    <div className="fixed bottom-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-primary/20 to-transparent"></div>
                </div>
            </div>
        </div>
    );
}
