"use client";

import { useState } from "react";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
    DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
    Plus,
    X,
    FileText,
    Terminal,
    GraduationCap,
    File,
    CheckCircle,
    Lock,
    Globe
} from "lucide-react";
import { cn } from "@/utils/helpers";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { toast } from "sonner";

interface CreateWorkspaceModalProps {
    isOpen: boolean;
    onClose: () => void;
}

const templates = [
    {
        id: "prd",
        name: "Product Requirement",
        description: "Focus on features and user stories",
        icon: FileText,
        color: "text-primary"
    },
    {
        id: "tech-spec",
        name: "Technical Spec",
        description: "Architecture, API, and flowcharts",
        icon: Terminal,
        color: "text-indigo-500"
    },
    {
        id: "research",
        name: "Research Paper",
        description: "Academic citations and latex support",
        icon: GraduationCap,
        color: "text-amber-500"
    },
    {
        id: "blank",
        name: "Blank Workspace",
        description: "Start from a clean slate",
        icon: File,
        color: "text-muted-foreground"
    }
];

export function CreateWorkspaceModal({ isOpen, onClose }: CreateWorkspaceModalProps) {
    const [name, setName] = useState("");
    const [selectedTemplate, setSelectedTemplate] = useState("prd");
    const [isPrivate, setIsPrivate] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const router = useRouter();

    const handleCreate = async () => {
        if (!name.trim()) return;
        setIsSubmitting(true);
        try {
            const { data: { session }, error: sessionError } = await supabase.auth.getSession();
            console.log("[CreateWorkspaceModal] Current session:", session ? "Found" : "None", sessionError || "");

            if (!session) {
                toast.error("You must be signed in to create a workspace.");
                setIsSubmitting(false);
                return;
            }

            const res = await fetch("/api/workspaces", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${session.access_token}`
                },
                body: JSON.stringify({ name, template: selectedTemplate, isPrivate }),
            });

            if (res.ok) {
                const { data } = await res.json();
                toast.success("Workspace created successfully!");
                router.push(`/workspace/${data.id}`);
                onClose();
            } else {
                const errorData = await res.json().catch(() => ({}));
                const message = errorData.error || "Failed to create workspace";
                console.error("Failed to create workspace:", message, errorData);
                toast.error(message);
            }
        } catch (error) {
            console.error("Error creating workspace:", error);
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
            <DialogContent className="max-w-xl p-0 gap-0 overflow-hidden bg-card border-border">
                <DialogHeader className="px-6 py-4 border-b border-border bg-muted/30">
                    <div className="flex items-center gap-3">
                        <div className="bg-primary/10 p-2 rounded-lg">
                            <Plus className="w-5 h-5 text-primary" />
                        </div>
                        <div className="text-left">
                            <DialogTitle className="text-lg font-bold text-foreground leading-none">Create New Workspace</DialogTitle>
                            <DialogDescription className="text-xs text-muted-foreground mt-1">
                                Set up a professional environment for your docs.
                            </DialogDescription>
                        </div>
                    </div>
                </DialogHeader>

                <div className="p-6 space-y-6 text-left">
                    {/* Workspace Name Input */}
                    <div className="space-y-2">
                        <label htmlFor="workspace-name" className="text-sm font-semibold text-foreground">
                            Workspace Name
                        </label>
                        <Input
                            id="workspace-name"
                            className="h-11 rounded-lg border-border bg-muted/50"
                            placeholder="e.g. Q4 Product Roadmap"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                        />
                    </div>

                    {/* Template Selector */}
                    <div className="space-y-3">
                        <label className="text-sm font-semibold text-foreground">
                            Select Template
                        </label>
                        <div className="grid grid-cols-2 gap-3">
                            {templates.map((template) => {
                                const Icon = template.icon;
                                const isSelected = selectedTemplate === template.id;
                                return (
                                    <div
                                        key={template.id}
                                        onClick={() => setSelectedTemplate(template.id)}
                                        className={cn(
                                            "cursor-pointer relative flex flex-col p-3 rounded-lg border-2 transition-all h-full",
                                            isSelected
                                                ? "border-primary bg-primary/5"
                                                : "border-border bg-muted/30 hover:border-primary/50"
                                        )}
                                    >
                                        {isSelected && (
                                            <div className="absolute top-2 right-2 text-primary">
                                                <CheckCircle className="w-4 h-4 fill-primary text-primary-foreground" />
                                            </div>
                                        )}
                                        <Icon className={cn("w-5 h-5 mb-2", template.color)} />
                                        <span className="text-sm font-bold text-foreground">{template.name}</span>
                                        <span className="text-[10px] text-muted-foreground mt-1 leading-tight">{template.description}</span>
                                    </div>
                                );
                            })}
                        </div>
                    </div>

                    {/* Privacy Toggle (Mock) */}
                    <div className="flex items-center gap-2 pt-2 cursor-pointer select-none" onClick={() => setIsPrivate(!isPrivate)}>
                        <div className={cn(
                            "w-4 h-4 rounded border flex items-center justify-center transition-colors",
                            isPrivate ? "bg-primary border-primary" : "border-border"
                        )}>
                            {isPrivate && <Plus className="w-3 h-3 text-primary-foreground rotate-45" />}
                        </div>
                        <span className="text-xs text-muted-foreground">Make this workspace private</span>
                        {isPrivate ? <Lock className="w-3 h-3 text-muted-foreground ml-auto" /> : <Globe className="w-3 h-3 text-muted-foreground ml-auto" />}
                    </div>
                </div>

                <DialogFooter className="px-6 py-4 bg-muted/30 border-t border-border flex flex-row items-center justify-end sm:justify-end gap-3 space-x-0">
                    <Button
                        variant="ghost"
                        onClick={onClose}
                        className="text-sm font-semibold text-muted-foreground"
                    >
                        Cancel
                    </Button>
                    <Button
                        onClick={handleCreate}
                        disabled={!name.trim() || isSubmitting}
                        className="bg-primary text-primary-foreground px-6 font-bold shadow-lg shadow-primary/20"
                    >
                        {isSubmitting ? "Creating..." : "Create Workspace"}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
