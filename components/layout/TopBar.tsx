"use client";

import {
    Search,
    History,
    Share,
    Settings,
    PenTool,
    LayoutGrid,
    Eye,
    Command,
    ChevronDown,
    Loader2,
    MessageSquare,
    Sparkles
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useWorkspaceStore } from "@/store/workspaceStore";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { cn } from "@/utils/helpers";
import { useQuery } from "@tanstack/react-query";
import { useAIStore } from "@/store/ai-store";

export default function TopBar() {
    const { workspaceId } = useParams() as { workspaceId: string };
    const { setRightSidebar, rightSidebar } = useWorkspaceStore();
    const { isOpen: isAIOpen, setIsOpen: setIsAIOpen } = useAIStore();
    const router = useRouter();

    const { data: workspaceData, isLoading } = useQuery({
        queryKey: ["workspace", workspaceId],
        queryFn: async () => {
            const res = await fetch(`/api/workspaces/${workspaceId}`);
            if (!res.ok) throw new Error("Failed to fetch workspace");
            return res.json();
        }
    });

    const workspaceName = workspaceData?.data?.name || "Loading...";

    return (
        <header className="fixed top-4 left-1/2 -translate-x-1/2 w-[calc(100%-2rem)] max-w-5xl h-14 bg-card/70 backdrop-blur-xl border border-border shadow-2xl rounded-2xl flex items-center justify-between px-6 z-50 transition-all duration-300 hover:bg-card/80 font-sans">
            <div className="flex items-center gap-6">
                <div className="flex items-center gap-2.5 group">
                    <div className="size-8 bg-primary rounded-lg flex items-center justify-center text-primary-foreground shadow-lg shadow-primary/20 rotate-3 group-hover:rotate-0 transition-all cursor-pointer">
                        <PenTool className="w-4 h-4" />
                    </div>
                    <div className="flex flex-col">
                        <div className="flex items-center gap-1.5">
                            <h1 className="text-xs font-black leading-tight tracking-tight text-foreground uppercase">DocIDE</h1>
                            <div className="size-1 rounded-full bg-primary animate-pulse" />
                            <span className="text-[9px] font-bold text-primary px-1.5 bg-primary/10 rounded tracking-tighter">BETA</span>
                        </div>
                        <div className="flex items-center gap-1">
                            {isLoading ? (
                                <Loader2 className="size-3 animate-spin text-zinc-400" />
                            ) : (
                                <p className="text-[10px] text-muted-foreground font-bold uppercase tracking-widest flex items-center gap-1 truncate max-w-[120px]">
                                    {workspaceName} <ChevronDown size={8} className="text-muted-foreground/50" />
                                </p>
                            )}
                        </div>
                    </div>
                </div>

                <div className="h-6 w-px bg-border/60 mx-1"></div>
                <nav className="flex items-center gap-1 bg-muted/40 backdrop-blur-sm rounded-xl p-1 border border-border/30">
                    <Button variant="ghost" size="sm" className="h-8 px-4 text-[12px] font-bold rounded-lg bg-card shadow-sm text-primary hover:text-primary transition-all border border-border/20">
                        <PenTool className="w-3.5 h-3.5 mr-2" />
                        Write
                    </Button>
                    <Button variant="ghost" size="sm" className="h-8 px-4 text-[12px] font-bold rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted/50 transition-colors">
                        <LayoutGrid className="w-3.5 h-3.5 mr-2" />
                        Structure
                    </Button>
                    <Button variant="ghost" size="sm" className="h-8 px-4 text-[12px] font-bold rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted/50 transition-colors">
                        <Eye className="w-3.5 h-3.5 mr-2" />
                        Review
                    </Button>
                </nav>
            </div>

            <div className="flex items-center gap-4">
                <div className="hidden sm:flex relative group items-center">
                    <Search className="absolute left-3 size-3.5 text-muted-foreground transition-colors group-focus-within:text-primary z-10" />
                    <Input
                        className="bg-muted/50 border-border/50 h-9 pl-9 pr-12 text-[12px] w-48 rounded-xl focus-visible:ring-primary/20 focus-visible:ring-2 focus-visible:border-primary transition-all placeholder:text-muted-foreground/60 font-medium"
                        placeholder="Search..."
                    />
                    <div className="absolute right-2 flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-popover/80 border border-border text-[9px] text-muted-foreground font-bold select-none pointer-events-none shadow-sm">
                        <Command className="size-2" />
                        <span>K</span>
                    </div>
                </div>

                <div className="flex items-center gap-1 ml-1">
                    <Button
                        variant={isAIOpen ? "default" : "ghost"}
                        size="icon"
                        className={cn(
                            "h-9 w-9 rounded-xl transition-all",
                            isAIOpen ? "shadow-lg shadow-primary/20" : "text-muted-foreground hover:text-primary hover:bg-primary/5"
                        )}
                        onClick={() => setIsAIOpen(!isAIOpen)}
                    >
                        <Sparkles className={cn("size-4.5", isAIOpen && "fill-current")} />
                    </Button>

                    <Button
                        variant={rightSidebar === "snapshots" ? "default" : "ghost"}
                        size="icon"
                        className={cn(
                            "h-9 w-9 rounded-xl transition-all",
                            rightSidebar === "snapshots" ? "shadow-lg shadow-primary/20" : "text-muted-foreground hover:text-primary hover:bg-primary/5"
                        )}
                        onClick={() => setRightSidebar(rightSidebar === "snapshots" ? "null" as any : "snapshots")}
                    >
                        <History className="size-4.5" />
                    </Button>

                    <Button
                        variant="ghost"
                        size="icon"
                        className="h-9 w-9 text-muted-foreground hover:text-primary hover:bg-primary/5 rounded-xl transition-all"
                        onClick={() => router.push("/settings")}
                    >
                        <Settings className="size-4.5" />
                    </Button>
                </div>

                <div className="h-8 w-8 rounded-lg bg-primary/10 border border-primary/20 flex items-center justify-center ml-1 overflow-hidden cursor-pointer hover:ring-2 hover:ring-primary/20 transition-all shadow-md">
                    <img
                        alt="User avatar"
                        className="rounded-lg object-cover w-full h-full p-0.5"
                        src="https://lh3.googleusercontent.com/aida-public/AB6AXuBCRj4FDHhmiViEC67Mz-7YdNlJlZUxGX59LKUu3XxlCORJDrUARqt8iJm1rc77-LzpNmOM63DNupLERG_DbEZtGVal_JEOH7WIT7YqcZ6Hw_ypls-NrRthkk41QHeESTkWGEO9_xj5QLsdCcbeINhJA305q30AsZNgVo5H4vPy7DUvmW8qZ7l030rYfOV7fatwyv7MnrZQZsTAC8C5HFXI2kV4BeOoFVDcx4CffIj_qOAdUCnE1qLA67sIrz2ZQ7EV8VwjCodZ_ow"
                    />
                </div>
            </div>
        </header>
    );
}
