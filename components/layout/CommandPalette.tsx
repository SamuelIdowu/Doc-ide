"use client";

import { useEffect, useState } from "react";
import {
    CommandDialog,
    CommandEmpty,
    CommandGroup,
    CommandInput,
    CommandItem,
    CommandList,
} from "@/components/ui/command";
import {
    Search,
    FilePlus,
    FolderPlus,
    Save,
    History,
    Settings,
    Laptop,
    Moon,
    Sun,
    Sparkles,
    Zap,
    Brain,
    Bot,
    Terminal as TerminalIcon
} from "lucide-react";
import { useTheme } from "next-themes";
import { useRouter, useParams } from "next/navigation";
import { useFileOperations } from "@/hooks/useFileOperations";
import { useWorkspaceStore } from "@/store/workspaceStore";
import { toast } from "sonner";
import { cn } from "@/utils/helpers";

export function CommandPalette() {
    const [open, setOpen] = useState(false);
    const { setTheme } = useTheme();
    const router = useRouter();
    const { workspaceId } = useParams() as { workspaceId: string };
    const { setRightSidebar } = useWorkspaceStore();
    const { createFile } = useFileOperations(workspaceId);

    useEffect(() => {
        const down = (e: KeyboardEvent) => {
            if (e.key === "k" && (e.metaKey || e.ctrlKey)) {
                e.preventDefault();
                setOpen((open) => !open);
            }
        };

        document.addEventListener("keydown", down);
        return () => document.removeEventListener("keydown", down);
    }, []);

    const runCommand = (command: () => void) => {
        setOpen(false);
        command();
    };

    const handleCreatePlaceholder = (type: "file" | "folder") => {
        const name = window.prompt(`Enter ${type} name:`);
        if (name) {
            createFile({ name, type, parentId: null });
            toast.success(`Created ${type}: ${name}`);
        }
    };

    const handleSnapshot = async () => {
        const name = window.prompt("Enter snapshot name:");
        if (!name) return;

        try {
            const res = await fetch(`/api/workspaces/${workspaceId}/snapshots`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ name }),
            });
            if (res.ok) {
                toast.success(`Snapshot "${name}" captured!`);
            } else {
                toast.error("Failed to capture snapshot");
            }
        } catch (error) {
            toast.error("Error capturing snapshot");
        }
    };

    return (
        <CommandDialog open={open} onOpenChange={setOpen}>
            <div className="flex items-center border-b border-border px-4 py-2 bg-muted/50">
                <Search className="mr-3 h-4 w-4 text-muted-foreground shrink-0" />
                <CommandInput
                    placeholder="Type a command or search..."
                    className="flex-1 bg-transparent border-none focus:ring-0 text-sm h-10 outline-none"
                />
                <div className="flex items-center gap-1.5 px-2 py-1 rounded bg-muted border border-border ml-auto shrink-0">
                    <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-tighter">ESC</span>
                </div>
            </div>
            <CommandList className="max-h-[450px] overflow-y-auto bg-popover/90 backdrop-blur-xl custom-scrollbar">
                <CommandEmpty className="py-12 text-center text-sm text-muted-foreground">
                    <div className="flex flex-col items-center gap-3">
                        <div className="size-12 rounded-full bg-muted flex items-center justify-center text-muted-foreground">
                            <Search size={24} />
                        </div>
                        <p>No results found for your search.</p>
                    </div>
                </CommandEmpty>

                <CommandGroup heading="AI Tools" className="px-2 py-3 overflow-hidden">
                    <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-primary/50 to-transparent"></div>
                    <CommandItem
                        onSelect={() => runCommand(() => toast.info("AI Chat coming soon"))}
                        className="group flex items-center justify-between px-3 py-2.5 rounded-lg cursor-pointer transition-all hover:bg-primary/10 text-foreground hover:text-primary mb-1 border border-transparent hover:border-primary/20"
                    >
                        <div className="flex items-center gap-3">
                            <div className="size-8 rounded-lg bg-primary/10 flex items-center justify-center text-primary group-hover:scale-110 transition-transform">
                                <Sparkles size={16} />
                            </div>
                            <div className="flex flex-col">
                                <span className="text-sm font-semibold">AI Assistant</span>
                                <span className="text-[10px] text-muted-foreground group-hover:text-primary/70">Solve complex coding tasks</span>
                            </div>
                        </div>
                        <Zap size={14} className="text-primary animate-pulse" />
                    </CommandItem>
                    <CommandItem
                        onSelect={() => runCommand(() => toast.info("Code generation coming soon"))}
                        className="group flex items-center justify-between px-3 py-2.5 rounded-lg cursor-pointer transition-all hover:bg-violet-500/10 text-foreground hover:text-violet-400 mb-1 border border-transparent hover:border-violet-500/20"
                    >
                        <div className="flex items-center gap-3">
                            <div className="size-8 rounded-lg bg-violet-500/10 flex items-center justify-center text-violet-400 group-hover:scale-110 transition-transform">
                                <Brain size={16} />
                            </div>
                            <div className="flex flex-col">
                                <span className="text-sm font-semibold">Generate Module</span>
                                <span className="text-[10px] text-muted-foreground group-hover:text-violet-400/70">Create entire files from scratch</span>
                            </div>
                        </div>
                    </CommandItem>
                </CommandGroup>

                <CommandGroup heading="General" className="px-2 py-3">
                    <CommandItem
                        onSelect={() => runCommand(() => handleCreatePlaceholder("file"))}
                        className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-foreground hover:bg-muted transition-colors"
                    >
                        <FilePlus className="h-4 w-4 text-muted-foreground" />
                        <span className="text-sm font-medium">New File</span>
                    </CommandItem>
                    <CommandItem
                        onSelect={() => runCommand(() => handleCreatePlaceholder("folder"))}
                        className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-foreground hover:bg-muted transition-colors"
                    >
                        <FolderPlus className="h-4 w-4 text-muted-foreground" />
                        <span className="text-sm font-medium">New Folder</span>
                    </CommandItem>
                    <CommandItem
                        onSelect={() => runCommand(() => toast.success("Workspace saved"))}
                        className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-foreground hover:bg-muted transition-colors"
                    >
                        <Save className="h-4 w-4 text-muted-foreground" />
                        <span className="text-sm font-medium">Save Workspace</span>
                    </CommandItem>
                    <CommandItem
                        onSelect={() => runCommand(handleSnapshot)}
                        className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-foreground hover:bg-muted transition-colors"
                    >
                        <History className="h-4 w-4 text-muted-foreground" />
                        <span className="text-sm font-medium">Capture Snapshot</span>
                    </CommandItem>
                </CommandGroup>

                <CommandGroup heading="Navigation" className="px-2 py-3">
                    <CommandItem
                        onSelect={() => runCommand(() => setRightSidebar("search"))}
                        className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-foreground hover:bg-muted transition-colors"
                    >
                        <Search className="h-4 w-4 text-muted-foreground" />
                        <span className="text-sm font-medium">Global Search</span>
                    </CommandItem>
                    <CommandItem
                        onSelect={() => runCommand(() => setRightSidebar("snapshots"))}
                        className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-foreground hover:bg-muted transition-colors"
                    >
                        <History className="h-4 w-4 text-muted-foreground" />
                        <span className="text-sm font-medium">Snapshot Browser</span>
                    </CommandItem>
                    <CommandItem
                        onSelect={() => runCommand(() => router.push("/settings"))}
                        className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-foreground hover:bg-muted transition-colors"
                    >
                        <Settings className="h-4 w-4 text-muted-foreground" />
                        <span className="text-sm font-medium">Open Settings</span>
                    </CommandItem>
                </CommandGroup>

                <CommandGroup heading="Theme" className="px-2 py-3">
                    <CommandItem
                        onSelect={() => runCommand(() => setTheme("light"))}
                        className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-foreground hover:bg-muted transition-colors"
                    >
                        <Sun className="h-4 w-4 text-muted-foreground" />
                        <span className="text-sm font-medium">Switch to Light Theme</span>
                    </CommandItem>
                    <CommandItem
                        onSelect={() => runCommand(() => setTheme("dark"))}
                        className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-foreground hover:bg-muted transition-colors"
                    >
                        <Moon className="h-4 w-4 text-muted-foreground" />
                        <span className="text-sm font-medium">Switch to Dark Theme</span>
                    </CommandItem>
                    <CommandItem
                        onSelect={() => runCommand(() => setTheme("system"))}
                        className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-foreground hover:bg-muted transition-colors"
                    >
                        <Laptop className="h-4 w-4 text-muted-foreground" />
                        <span className="text-sm font-medium">Use System Defaults</span>
                    </CommandItem>
                </CommandGroup>
            </CommandList>
            <div className="flex items-center border-t border-border px-4 py-3 bg-muted/50 backdrop-blur-md">
                <div className="flex items-center gap-3 text-[10px] font-bold text-muted-foreground uppercase tracking-widest">
                    <div className="flex items-center gap-1.5">
                        <span className="px-1.5 py-0.5 rounded bg-muted border border-border">↑↓</span>
                        <span>Navigate</span>
                    </div>
                    <div className="flex items-center gap-1.5 ms-4">
                        <span className="px-1.5 py-0.5 rounded bg-muted border border-border">ENTER</span>
                        <span>Select</span>
                    </div>
                </div>
            </div>
        </CommandDialog>
    );
}
