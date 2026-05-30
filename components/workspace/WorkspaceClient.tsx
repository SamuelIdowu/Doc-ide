"use client";

import Sidebar from "../layout/Sidebar";
import AIPanel from "../layout/AIPanel";
import TabbedEditor from "../editor/TabbedEditor";
import { useWorkspaceStore } from "@/store/workspaceStore";
import { cn } from "@/utils/helpers";
import { SearchSidebar } from "./SearchSidebar";
import { SnapshotSidebar } from "./SnapshotSidebar";
import { CommandPalette } from "../layout/CommandPalette";
import { Search, History, MessageSquare, Settings, Sparkles, Loader2, Bell } from "lucide-react";
import Link from "next/link";
import { useAIStore } from "@/store/ai-store";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { AISelectionTrigger } from "./AISelectionTrigger";
import { AIDiffView } from "./AIDiffView";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { supabase } from "@/lib/supabase";

export default function WorkspaceClient({ workspaceId }: { workspaceId: string }) {
    const { isSplitView, rightSidebar, setRightSidebar } = useWorkspaceStore();
    const {
        isOpen: isAIOpen,
        setIsOpen: setIsAIOpen,
        selectionText,
        triggerPosition,
        improvedText,
        setImprovedText,
        isImproving,
        setIsImproving,
        setApplyPending
    } = useAIStore();

    const { data: workspaceData, isLoading } = useQuery({
        queryKey: ["workspace", workspaceId],
        queryFn: async () => {
            const res = await fetch(`/api/workspaces/${workspaceId}`);
            if (!res.ok) throw new Error("Failed to fetch workspace");
            return res.json();
        }
    });

    const workspaceName = workspaceData?.data?.name || "Project";

    const handleImprove = async () => {
        if (!selectionText) return;

        setIsImproving(true);
        try {
            const { data: { session } } = await supabase.auth.getSession();
            const { activeFileId } = useWorkspaceStore.getState();

            const res = await fetch("/api/ai/improve", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    ...(session?.access_token ? { "Authorization": `Bearer ${session.access_token}` } : {})
                },
                body: JSON.stringify({
                    text: selectionText,
                    workspaceId,
                    fileId: activeFileId,
                }),
            });
            const data = await res.json();
            if (data.improvedText) {
                setImprovedText(data.improvedText);
            }
        } catch (error) {
            console.error("Improvement failed", error);
        } finally {
            setIsImproving(false);
        }
    };

    return (
        <div className="flex flex-col flex-1 overflow-hidden h-full">
            <div className="flex flex-1 overflow-hidden relative">
                <CommandPalette />

                <Sidebar workspaceName={workspaceName} />

                <main className="flex-1 overflow-hidden flex bg-background">
                    <div className={cn("flex-1 overflow-hidden", isSplitView ? "flex" : "block")}>
                        <div className={cn("flex-1 h-full overflow-y-auto custom-scrollbar", isSplitView && "border-r border-border")}>
                            <TabbedEditor split="primary" />
                        </div>
                        {isSplitView && (
                            <div className="flex-1 h-full overflow-y-auto custom-scrollbar">
                                <TabbedEditor split="secondary" />
                            </div>
                        )}
                    </div>
                </main>

                {/* Right Sidebars */}
                {rightSidebar === "search" && <SearchSidebar />}
                {rightSidebar === "snapshots" && <SnapshotSidebar />}
                <AIPanel />
            </div>

            {/* Status Bar (Footer) */}
            <footer className="h-7 bg-card border-t border-border flex items-center justify-between px-4 text-[10px] font-black text-muted-foreground shrink-0 z-20">
                <div className="flex items-center gap-5">
                    <div className="flex items-center gap-1.5">
                        <div className="size-1 rounded-full bg-green-500 shadow-sm shadow-green-500/50" />
                        <span className="tracking-widest uppercase">Cloud Synced</span>
                    </div>
                    <div className="h-3 w-px bg-border mx-1" />
                    <div className="flex items-center gap-1.5 opacity-60">
                        <History size={10} />
                        <span className="tracking-widest uppercase text-primary">V1.4.2 DRAFT</span>
                    </div>
                </div>
                <div className="flex items-center gap-5">
                    <span className="tracking-widest uppercase hover:text-primary cursor-pointer transition-colors">UTF-8</span>
                    <span className="tracking-widest uppercase hover:text-primary cursor-pointer transition-colors">MARKDOWN</span>
                    <div className="h-3 w-px bg-border mx-1" />
                    <div className="flex items-center gap-1.5 bg-primary/10 px-2 py-0.5 rounded text-primary border border-primary/20">
                        <Bell size={10} />
                        <span className="tracking-widest uppercase">2 ALERTS</span>
                    </div>
                </div>
            </footer>

            {/* AI Components */}
            <AISelectionTrigger
                visible={!!selectionText && !!triggerPosition && !improvedText}
                position={triggerPosition || { x: 0, y: 0 }}
                onImprove={handleImprove}
            />

            <AIDiffView
                isOpen={!!improvedText}
                onClose={() => setImprovedText(null)}
                originalText={selectionText || ""}
                suggestedText={improvedText || ""}
                onApply={() => setApplyPending(true)}
                onDiscard={() => setImprovedText(null)}
            />
        </div>
    );
}
