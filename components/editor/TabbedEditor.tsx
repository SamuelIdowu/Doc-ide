"use client";

import { useWorkspaceStore } from "@/store/workspaceStore";
import { X, LayoutPanelLeft, Eye, Code, FileText, ChevronRight } from "lucide-react";
import { cn } from "@/utils/helpers";
import MonacoEditor from "@/components/editor/Editor";
import { useState } from "react";
import MarkdownPreview from "@/components/editor/MarkdownPreview";
import { Button } from "@/components/ui/button";

interface TabbedEditorProps {
    split: "primary" | "secondary";
}

export default function TabbedEditor({ split }: TabbedEditorProps) {
    const {
        openFileIds,
        activeFileId,
        splitActiveFileId,
        fileMetadata,
        setActiveFile,
        setSplitActiveFile,
        closeFile,
        toggleSplitView
    } = useWorkspaceStore();

    const [viewMode, setViewMode] = useState<"editor" | "preview">("editor");

    const currentActiveId = split === "primary" ? activeFileId : splitActiveFileId;
    const setLocalActive = split === "primary" ? setActiveFile : setSplitActiveFile;

    return (
        <div className="flex flex-col h-full bg-background overflow-hidden border-r border-border last:border-r-0 font-sans">
            {/* Tab Bar */}
            <div className="flex items-center bg-muted/30 border-b border-border px-2 overflow-x-auto no-scrollbar h-11">
                {openFileIds.map((id) => (
                    <div
                        key={id}
                        onClick={() => setLocalActive(id)}
                        className={cn(
                            "group flex items-center gap-2 px-4 h-full text-xs cursor-pointer border-b-2 transition-all min-w-fit relative",
                            currentActiveId === id
                                ? "bg-background text-primary border-primary font-bold shadow-[inset_0_-4px_10px_rgba(var(--primary-rgb),0.05)]"
                                : "text-muted-foreground border-transparent hover:text-foreground hover:bg-muted/50"
                        )}
                    >
                        <FileText size={12} className={cn("shrink-0", currentActiveId === id ? "text-primary" : "text-muted-foreground/60")} />
                        <span className="truncate max-w-[140px] tracking-tight">{fileMetadata[id]?.name || "Loading..."}</span>
                        <button
                            onClick={(e) => {
                                e.stopPropagation();
                                closeFile(id);
                            }}
                            className={cn(
                                "p-0.5 hover:bg-muted rounded-md transition-all ml-1 shrink-0",
                                currentActiveId === id ? "opacity-100" : "opacity-0 group-hover:opacity-100"
                            )}
                        >
                            <X size={12} />
                        </button>
                    </div>
                ))}

                {openFileIds.length === 0 && (
                    <div className="px-4 py-2 text-[11px] text-muted-foreground/50 font-bold uppercase tracking-widest opacity-50 flex items-center gap-2">
                        <FileText size={12} />
                        Workspace Empty
                    </div>
                )}

                <div className="flex-1" />

                <div className="flex items-center gap-1 px-4 border-l border-border h-6 my-auto ml-2">
                    <Button
                        variant="ghost"
                        size="icon-xs"
                        onClick={() => setViewMode(viewMode === "editor" ? "preview" : "editor")}
                        className={cn(
                            "rounded-lg transition-all",
                            viewMode === "preview" ? "text-primary bg-primary/10" : "text-muted-foreground hover:text-foreground"
                        )}
                        title={viewMode === "editor" ? "Show Preview" : "Show Editor"}
                    >
                        {viewMode === "editor" ? <Eye size={14} /> : <Code size={14} />}
                    </Button>
                    {split === "primary" && (
                        <Button
                            variant="ghost"
                            size="icon-xs"
                            onClick={toggleSplitView}
                            className="text-muted-foreground hover:text-foreground rounded-lg ml-1"
                            title="Split Editor"
                        >
                            <LayoutPanelLeft size={14} />
                        </Button>
                    )}
                </div>
            </div>

            {/* Editor/Preview Area */}
            <div className="flex-1 overflow-hidden relative bg-background">
                {!currentActiveId ? (
                    <div className="h-full flex flex-col items-center justify-center gap-4 animate-in fade-in duration-700">
                        <div className="size-16 rounded-3xl bg-muted/30 flex items-center justify-center text-muted-foreground/40 border border-border shadow-sm">
                            <Code size={32} strokeWidth={1.5} />
                        </div>
                        <div className="text-center">
                            <h3 className="text-sm font-bold text-foreground mb-1">No file selected</h3>
                            <p className="text-xs text-muted-foreground font-medium">Select a file from the explorer to start writing</p>
                        </div>
                        <Button
                            variant="outline"
                            size="sm"
                            className="mt-2 rounded-xl text-[11px] font-bold uppercase tracking-wider"
                            onClick={() => {/* Trigger Explorer focus or similar */ }}
                        >
                            Open Explorer <ChevronRight size={12} className="ml-1" />
                        </Button>
                    </div>
                ) : (
                    <>
                        <div className={cn("h-full", viewMode === "preview" && "hidden")}>
                            <MonacoEditor fileId={currentActiveId} />
                        </div>
                        {viewMode === "preview" && (
                            <div className="h-full bg-background overflow-y-auto custom-scrollbar">
                                <div className="max-w-4xl mx-auto py-12 px-8 lg:px-16">
                                    <MarkdownPreview fileId={currentActiveId} />
                                </div>
                            </div>
                        )}
                    </>
                )}
            </div>
        </div>
    );
}
