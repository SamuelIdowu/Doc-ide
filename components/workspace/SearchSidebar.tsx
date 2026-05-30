"use client";

import { useState, useEffect } from "react";
import { useParams } from "next/navigation";
import {
    Search as SearchIcon,
    X,
    Loader2,
    File as FileIcon,
    ChevronRight
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useWorkspaceStore } from "@/store/workspaceStore";
import { ScrollArea } from "@/components/ui/scroll-area";

interface SearchResult {
    fileId: string;
    fileName: string;
    excerpt: string;
    line: number;
}

export function SearchSidebar() {
    const { workspaceId } = useParams() as { workspaceId: string };
    const { openFile, setRightSidebar } = useWorkspaceStore();
    const [query, setQuery] = useState("");
    const [results, setResults] = useState<SearchResult[]>([]);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        const delayDebounceFn = setTimeout(() => {
            if (query.trim().length >= 2) {
                performSearch();
            } else {
                setResults([]);
            }
        }, 300);

        return () => clearTimeout(delayDebounceFn);
    }, [query]);

    const performSearch = async () => {
        setLoading(true);
        try {
            const res = await fetch(`/api/workspaces/${workspaceId}/search?q=${encodeURIComponent(query)}`);
            const data = await res.json();
            if (res.ok) {
                setResults(data.data || []);
            }
        } catch (error) {
            console.error("Search failed:", error);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="flex flex-col h-full bg-sidebar border-l border-sidebar-border w-72 shrink-0 overflow-hidden shadow-2xl z-20">
            <div className="p-4 flex items-center justify-between border-b border-sidebar-border bg-sidebar-hover/10">
                <span className="text-[10px] font-black uppercase tracking-[0.2em] text-sidebar-foreground/50">Global Search</span>
                <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => setRightSidebar("none")}
                    className="h-8 w-8 rounded-xl hover:bg-sidebar-hover text-sidebar-foreground/50"
                >
                    <X className="size-4" />
                </Button>
            </div>

            <div className="p-4 bg-sidebar">
                <div className="relative group">
                    <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-sidebar-foreground/40 group-focus-within:text-primary transition-colors z-10" />
                    <Input
                        autoFocus
                        placeholder="Search workspace..."
                        className="pl-9 h-11 rounded-xl bg-sidebar-hover/50 border-sidebar-border text-sm font-medium focus-visible:ring-primary/20 focus-visible:border-primary transition-all"
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                    />
                </div>
            </div>

            <ScrollArea className="flex-1 px-3 pb-4">
                {loading ? (
                    <div className="flex items-center justify-center py-20">
                        <Loader2 className="size-6 text-primary animate-spin" />
                    </div>
                ) : results.length > 0 ? (
                    <div className="space-y-2 pt-1">
                        {results.map((result, idx) => (
                            <button
                                key={`${result.fileId}-${idx}`}
                                onClick={() => openFile(result.fileId, result.fileName)}
                                className="w-full text-left p-4 rounded-2xl hover:bg-sidebar-hover transition-all group border border-transparent hover:border-sidebar-border shadow-sm hover:shadow-md"
                            >
                                <div className="flex items-center gap-2 mb-2">
                                    <div className="size-6 rounded-lg bg-sidebar-hover/50 flex items-center justify-center group-hover:bg-primary/20 transition-colors">
                                        <FileIcon size={12} className="text-sidebar-foreground group-hover:text-primary" />
                                    </div>
                                    <span className="text-[12px] font-bold text-sidebar-foreground truncate">{result.fileName}</span>
                                </div>
                                <p className="text-[11px] text-sidebar-foreground/60 line-clamp-2 leading-relaxed font-medium">
                                    ...{result.excerpt}...
                                </p>
                                <div className="mt-3 flex items-center justify-between">
                                    <div className="flex items-center gap-1.5">
                                        <span className="text-[9px] font-black text-primary px-2 py-0.5 bg-primary/10 rounded-lg uppercase tracking-wider">Line {result.line}</span>
                                    </div>
                                    <ChevronRight size={14} className="text-sidebar-foreground/30 group-hover:text-primary transition-all translate-x-0 group-hover:translate-x-1" />
                                </div>
                            </button>
                        ))}
                    </div>
                ) : query.length >= 2 ? (
                    <div className="py-20 text-center animate-in fade-in duration-500">
                        <div className="size-14 rounded-2xl bg-sidebar-hover/50 flex items-center justify-center text-sidebar-foreground/30 mx-auto mb-4 border border-sidebar-border">
                            <SearchIcon size={24} />
                        </div>
                        <p className="text-xs text-sidebar-foreground/60 font-bold">No results found</p>
                        <p className="text-[10px] text-sidebar-foreground/40 mt-1 uppercase tracking-widest">Try a different keyword</p>
                    </div>
                ) : (
                    <div className="py-20 text-center px-6 grayscale-0 animate-in fade-in duration-700">
                        <div className="size-14 rounded-2xl bg-primary/5 flex items-center justify-center text-primary/30 mx-auto mb-4 border border-primary/5">
                            <SearchIcon size={24} />
                        </div>
                        <p className="text-[11px] text-sidebar-foreground/60 leading-relaxed font-bold uppercase tracking-widest">Global Index Search</p>
                        <p className="text-[10px] text-sidebar-foreground/40 mt-2 leading-relaxed">Enter at least 2 characters to search across all workspace documentation.</p>
                    </div>
                )}
            </ScrollArea>

            {/* IDE Layer Footer - Status */}
            <div className="p-5 border-t border-sidebar-border bg-sidebar">
                <div className="flex justify-between items-center mb-2.5">
                    <span className="text-[9px] font-black text-sidebar-foreground/40 tracking-[0.2em] uppercase">Semantic Index</span>
                    <span className="text-[9px] font-black text-green-500 flex items-center gap-1.5">
                        <div className="size-1.5 rounded-full bg-green-500 animate-pulse" />
                        READY
                    </span>
                </div>
                <div className="w-full h-1 bg-sidebar-hover/50 rounded-full overflow-hidden">
                    <div className="bg-primary h-full w-full opacity-30 shadow-[0_0_8px_rgba(var(--primary-rgb),0.5)]"></div>
                </div>
            </div>
        </div>
    );
}
