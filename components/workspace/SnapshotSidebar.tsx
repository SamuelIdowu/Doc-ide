"use client";

import { useState, useEffect } from "react";
import { useParams } from "next/navigation";
import {
    History,
    X,
    Save,
    Loader2,
    Calendar,
    Clock,
    RotateCcw,
    Sparkles
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useWorkspaceStore } from "@/store/workspaceStore";
import { toast } from "sonner";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Progress } from "@/components/ui/progress";
import { cn } from "@/utils/helpers";
import { supabase } from "@/lib/supabase";

interface Snapshot {
    id: string;
    name: string;
    createdAt: string;
}

export function SnapshotSidebar() {
    const { workspaceId } = useParams() as { workspaceId: string };
    const { setRightSidebar } = useWorkspaceStore();
    const [snapshots, setSnapshots] = useState<Snapshot[]>([]);
    const [snapshotName, setSnapshotName] = useState("");
    const [loading, setLoading] = useState(false);
    const [restoring, setRestoring] = useState<string | null>(null);

    const fetchSnapshots = async () => {
        try {
            const { data: { session } } = await supabase.auth.getSession();
            const res = await fetch(`/api/workspaces/${workspaceId}/snapshots`, {
                headers: {
                    ...(session?.access_token ? { "Authorization": `Bearer ${session.access_token}` } : {})
                }
            });
            const data = await res.json();
            if (res.ok) {
                // The API returns the array directly or in a .data property
                setSnapshots(Array.isArray(data) ? data : (data.data || []));
            }
        } catch (error) {
            console.error("Failed to fetch snapshots:", error);
        }
    };

    const captureSnapshot = async () => {
        if (!snapshotName.trim()) return;
        setLoading(true);
        try {
            const { data: { session } } = await supabase.auth.getSession();
            const res = await fetch(`/api/workspaces/${workspaceId}/snapshots`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    ...(session?.access_token ? { "Authorization": `Bearer ${session.access_token}` } : {})
                },
                body: JSON.stringify({ name: snapshotName }),
            });
            if (res.ok) {
                toast.success("State captured successfully");
                setSnapshotName("");
                fetchSnapshots();
            }
        } catch (error) {
            toast.error("Failed to capture state");
        } finally {
            setLoading(false);
        }
    };

    const handleRestore = async (snapshotId: string, name: string) => {
        if (!confirm(`Are you sure you want to restore "${name}"? Current unsaved changes might be lost.`)) return;

        setRestoring(snapshotId);
        try {
            const { data: { session } } = await supabase.auth.getSession();
            const res = await fetch(`/api/workspaces/${workspaceId}/snapshots/${snapshotId}/restore`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    ...(session?.access_token ? { "Authorization": `Bearer ${session.access_token}` } : {})
                },
            });

            if (res.ok) {
                toast.success(`State "${name}" restored`);
                window.location.reload();
            } else {
                toast.error("Failed to restore state");
            }
        } catch (error) {
            toast.error("Error during restoration");
        } finally {
            setRestoring(null);
        }
    };

    useEffect(() => {
        fetchSnapshots();
    }, [workspaceId]);

    const capacity = 50;
    const usage = (snapshots.length / capacity) * 100;

    return (
        <div className="flex flex-col h-full bg-sidebar border-l border-sidebar-border w-72 shrink-0 overflow-hidden shadow-2xl z-20 font-sans">
            <div className="p-4 flex items-center justify-between border-b border-sidebar-border bg-sidebar-hover/10">
                <span className="text-[10px] font-black uppercase tracking-[0.2em] text-sidebar-foreground/50">Time Travel</span>
                <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => setRightSidebar("none")}
                    className="h-8 w-8 rounded-xl hover:bg-sidebar-hover text-sidebar-foreground/50"
                >
                    <X className="size-4" />
                </Button>
            </div>

            <div className="p-5 border-b border-sidebar-border/50 bg-sidebar">
                <div className="flex flex-col gap-3">
                    <div className="relative group">
                        <Sparkles className="absolute left-3 top-1/2 -translate-y-1/2 size-3.5 text-primary opacity-50 group-focus-within:opacity-100 transition-opacity" />
                        <Input
                            placeholder="State name..."
                            className="h-10 pl-9 rounded-xl bg-sidebar-hover/50 border-sidebar-border text-xs font-bold focus-visible:ring-primary/20 focus-visible:border-primary transition-all"
                            value={snapshotName}
                            onChange={(e) => setSnapshotName(e.target.value)}
                        />
                    </div>
                    <Button
                        onClick={captureSnapshot}
                        disabled={loading || !snapshotName.trim()}
                        className="w-full h-10 rounded-xl bg-primary hover:bg-primary/90 text-primary-foreground text-[11px] font-black uppercase tracking-widest transition-all shadow-lg shadow-primary/20 active:scale-95 disabled:opacity-50"
                    >
                        {loading ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Save className="w-4 h-4 mr-2" />}
                        Capture State
                    </Button>
                </div>
            </div>

            <ScrollArea className="flex-1 px-3 py-4 bg-sidebar">
                <div className="space-y-2">
                    {snapshots.length > 0 ? (
                        snapshots.map((snapshot) => (
                            <div
                                key={snapshot.id}
                                className="group p-4 rounded-2xl bg-sidebar hover:bg-sidebar-hover border border-sidebar-border/60 shadow-sm hover:shadow-md transition-all active:scale-[0.98]"
                            >
                                <div className="flex items-center justify-between mb-2">
                                    <span className="text-[12px] font-black truncate text-sidebar-foreground">{snapshot.name}</span>
                                    <div className="flex items-center gap-1 text-[9px] font-bold text-sidebar-foreground/50 uppercase tracking-tighter">
                                        <Clock size={10} />
                                        {new Date(snapshot.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                    </div>
                                </div>
                                <div className="flex items-center justify-between mt-3">
                                    <div className="flex items-center gap-1.5 opacity-60">
                                        <Calendar size={10} className="text-sidebar-foreground/50" />
                                        <span className="text-[10px] font-bold text-sidebar-foreground/60 uppercase">{new Date(snapshot.createdAt).toLocaleDateString()}</span>
                                    </div>
                                    <Button
                                        variant="ghost"
                                        size="sm"
                                        onClick={() => handleRestore(snapshot.id, snapshot.name)}
                                        disabled={!!restoring}
                                        className="h-8 rounded-lg text-[10px] font-black text-primary hover:text-primary hover:bg-primary/10 transition-all px-3 uppercase tracking-tighter group-hover:scale-105"
                                    >
                                        {restoring === snapshot.id ? "RESTORING..." : (
                                            <>
                                                <RotateCcw size={12} className="mr-1.5 stroke-[3]" />
                                                RESTORE
                                            </>
                                        )}
                                    </Button>
                                </div>
                            </div>
                        ))
                    ) : (
                        <div className="py-20 text-center px-6 animate-in fade-in duration-700">
                            <div className="size-16 rounded-3xl bg-sidebar-hover/50 flex items-center justify-center text-sidebar-foreground/30 mx-auto mb-5 border border-sidebar-border">
                                <History size={32} strokeWidth={1.5} />
                            </div>
                            <p className="text-[12px] text-sidebar-foreground/60 font-black uppercase tracking-widest">No timeline items</p>
                            <p className="text-[10px] text-sidebar-foreground/40 mt-2 leading-relaxed">Capture a state to preserve your work and enable instant rollback.</p>
                        </div>
                    )}
                </div>
            </ScrollArea>

            {/* Timeline Metrics */}
            <div className="p-5 border-t border-sidebar-border bg-sidebar">
                <div className="bg-sidebar-hover/50 p-4 rounded-2xl border border-sidebar-border border-dashed">
                    <div className="flex justify-between items-center mb-2.5">
                        <span className="text-[10px] font-black text-sidebar-foreground/40 tracking-[0.2em] uppercase">Storage Capacity</span>
                        <span className={cn(
                            "text-[10px] font-black",
                            snapshots.length > 40 ? "text-red-500" : "text-primary"
                        )}>
                            {snapshots.length} / {capacity}
                        </span>
                    </div>
                    <Progress value={usage} className="h-2 bg-sidebar-hover/50" />
                </div>
            </div>
        </div>
    );
}
