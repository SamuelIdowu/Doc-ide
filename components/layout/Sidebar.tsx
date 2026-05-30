"use client";

import { useState } from "react";
import {
    File,
    Folder,
    FolderOpen,
    ChevronRight,
    ChevronDown,
    FilePlus,
    FolderPlus,
    Sparkles,
    Search as SearchIcon,
    Code,
    History,
    FileText,
    Database,
    Cpu,
    Zap
} from "lucide-react";
import { cn } from "@/utils/helpers";
import { useWorkspaceStore } from "@/store/workspaceStore";
import { useParams } from "next/navigation";
import { TreeNode } from "@/types";
import { useFileTree } from "@/hooks/useFileTree";
import { useFileDragAndDrop } from "@/hooks/useFileDragAndDrop";
import { useFileOperations } from "@/hooks/useFileOperations";

export default function Sidebar({ workspaceName = "Project" }: { workspaceName?: string }) {
    const { workspaceId } = useParams() as { workspaceId: string };
    const { activeFileId, openFile, setRightSidebar } = useWorkspaceStore();
    const [expandedFolders, setExpandedFolders] = useState<Record<string, boolean>>({});

    const { files, isLoading, createFile } = useFileOperations(workspaceId);
    const tree = useFileTree(files);
    const { handleDragStart, handleDragOver, handleDragLeave, handleDrop } = useFileDragAndDrop(workspaceId);

    const [creating, setCreating] = useState<{ type: "file" | "folder"; parentId: string | null } | null>(null);
    const [newItemName, setNewItemName] = useState("");

    const toggleFolder = (id: string) => {
        setExpandedFolders((prev) => ({ ...prev, [id]: !prev[id] }));
    };

    const handleCreateStart = (type: "file" | "folder", parentId: string | null = null) => {
        setCreating({ type, parentId });
        setNewItemName("");
        if (parentId) {
            setExpandedFolders(prev => ({ ...prev, [parentId]: true }));
        }
    };

    const handleCreateSubmit = () => {
        if (newItemName && creating) {
            createFile({ name: newItemName, type: creating.type, parentId: creating.parentId });
            setCreating(null);
            setNewItemName("");
        }
    };

    const handleCreateCancel = () => {
        setCreating(null);
        setNewItemName("");
    };

    const renderTree = (nodes: TreeNode[], level: number = 0) => {
        return nodes.map((node) => {
            const isExpanded = expandedFolders[node.id];
            const isActive = activeFileId === node.id;

            if (node.type === "folder") {
                return (
                    <div key={node.id}>
                        <div
                            draggable
                            onDragStart={(e) => handleDragStart(e, node.id)}
                            onDragOver={handleDragOver}
                            onDragLeave={handleDragLeave}
                            onDrop={(e) => handleDrop(e, node.id)}
                            className={cn(
                                "group flex items-center gap-2 px-3 py-1.5 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground rounded-md cursor-pointer transition-colors text-sidebar-foreground border border-transparent hover:border-sidebar-border",
                            )}
                            style={{ marginLeft: `${level * 12}px` }}
                            onClick={() => toggleFolder(node.id)}
                        >
                            <span className="shrink-0 transition-transform duration-200">
                                {isExpanded ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
                            </span>
                            <span className={cn("shrink-0", isExpanded ? "text-sidebar-primary" : "text-sidebar-foreground/60")}>
                                {isExpanded ? <FolderOpen size={16} /> : <Folder size={16} />}
                            </span>
                            <span className="text-[13px] font-medium truncate flex-1">{node.name}</span>
                            <div className="opacity-0 group-hover:opacity-100 flex items-center gap-1">
                                <button
                                    onClick={(e) => { e.stopPropagation(); handleCreateStart("file", node.id); }}
                                    className="p-1 rounded hover:bg-sidebar-accent text-sidebar-foreground/60 hover:text-sidebar-primary transition-colors"
                                >
                                    <FilePlus size={14} />
                                </button>
                                <button
                                    onClick={(e) => { e.stopPropagation(); handleCreateStart("folder", node.id); }}
                                    className="p-1 rounded hover:bg-sidebar-accent text-sidebar-foreground/60 hover:text-sidebar-primary transition-colors"
                                >
                                    <FolderPlus size={14} />
                                </button>
                            </div>
                        </div>
                        {isExpanded && (
                            <div className="flex flex-col">
                                {creating?.parentId === node.id && (
                                    <div
                                        className="flex items-center gap-2 px-3 py-1.5 my-0.5"
                                        style={{ marginLeft: `${(level + 1) * 12 + 18}px` }}
                                    >
                                        <FileText size={14} className="text-sidebar-foreground/40" />
                                        <input
                                            autoFocus
                                            className="bg-sidebar text-sidebar-foreground text-[13px] px-2 py-0.5 border border-sidebar-primary/50 rounded outline-none w-full shadow-inner focus:ring-1 focus:ring-sidebar-ring/20"
                                            value={newItemName}
                                            onChange={(e) => setNewItemName(e.target.value)}
                                            onKeyDown={(e) => {
                                                if (e.key === "Enter") handleCreateSubmit();
                                                if (e.key === "Escape") handleCreateCancel();
                                            }}
                                            onBlur={handleCreateCancel}
                                        />
                                    </div>
                                )}
                                {renderTree(node.children, level + 1)}
                            </div>
                        )}
                    </div>
                );
            }

            return (
                <button
                    key={node.id}
                    draggable
                    onDragStart={(e) => handleDragStart(e, node.id)}
                    onClick={() => openFile(node.id, node.name)}
                    className={cn(
                        "w-full flex items-center gap-2 px-3 py-1.5 my-0.5 transition-all outline-none border border-transparent",
                        isActive
                            ? "bg-sidebar-accent text-sidebar-accent-foreground border-sidebar-border rounded-md font-semibold"
                            : "hover:bg-sidebar-accent hover:text-sidebar-accent-foreground rounded-md text-sidebar-foreground/80"
                    )}
                    style={{ marginLeft: `${level * 12 + 18}px`, width: `calc(100% - ${level * 12 + 18}px)` }}
                >
                    <FileText size={16} className={cn("shrink-0", isActive ? "text-sidebar-primary" : "text-sidebar-foreground/50")} />
                    <span className="text-[13px] truncate text-left flex-1">{node.name}</span>
                    {isActive && <div className="size-1.5 rounded-full bg-sidebar-primary shadow-sm" />}
                </button>
            );
        });
    };

    return (
        <aside className="w-64 border-r border-sidebar-border bg-sidebar flex flex-col shrink-0 overflow-hidden font-sans">
            <div className="p-4 flex items-center justify-between">
                <span className="text-[10px] font-bold uppercase tracking-widest text-sidebar-foreground/50">Explorer</span>
                <div className="flex items-center gap-1">
                    <button
                        className="p-1 rounded hover:bg-sidebar-accent text-sidebar-foreground/60 hover:text-sidebar-primary transition-colors"
                        onClick={() => handleCreateStart("file")}
                        title="New File"
                    >
                        <FilePlus size={14} />
                    </button>
                    <button
                        className="p-1 rounded hover:bg-sidebar-accent text-sidebar-foreground/60 hover:text-sidebar-primary transition-colors"
                        onClick={() => handleCreateStart("folder")}
                        title="New Folder"
                    >
                        <FolderPlus size={14} />
                    </button>
                </div>
            </div>

            <nav
                className="flex-1 overflow-y-auto custom-scrollbar px-2"
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={(e) => handleDrop(e, null)}
            >
                {creating?.parentId === null && (
                    <div className="flex items-center gap-2 px-3 py-1.5 my-1 border border-sidebar-primary/30 bg-sidebar-primary/5 rounded-md">
                        <FileText size={14} className="text-sidebar-primary/70 shrink-0" />
                        <input
                            autoFocus
                            className="bg-transparent text-sidebar-foreground text-[13px] px-1 outline-none w-full"
                            value={newItemName}
                            onChange={(e) => setNewItemName(e.target.value)}
                            onKeyDown={(e) => {
                                if (e.key === "Enter") handleCreateSubmit();
                                if (e.key === "Escape") handleCreateCancel();
                            }}
                            onBlur={handleCreateCancel}
                            placeholder={creating.type === "file" ? "file.md" : "folder_name"}
                        />
                    </div>
                )}
                {isLoading ? (
                    <div className="flex flex-col gap-2 p-4">
                        {[1, 2, 3].map(i => (
                            <div key={i} className="h-4 w-full bg-sidebar-accent rounded animate-pulse opacity-50" />
                        ))}
                    </div>
                ) : files.length === 0 ? (
                    <div className="px-4 py-12 flex flex-col items-center justify-center text-center opacity-50">
                        <div className="size-10 rounded-full bg-sidebar-accent flex items-center justify-center text-sidebar-foreground/50 mb-3">
                            <Folder size={18} />
                        </div>
                        <p className="text-xs text-sidebar-foreground/50 font-medium italic">Empty workspace</p>
                    </div>
                ) : (
                    <div className="pb-4">
                        {renderTree(tree)}
                    </div>
                )}
            </nav>

            {/* AI Power Indicator from Design */}
            <div className="px-3 pb-2 pt-1 border-t border-sidebar-border">
                <div className="bg-gradient-to-br from-sidebar-primary/15 to-sidebar-accent p-3 rounded-xl border border-sidebar-border flex items-center gap-3">
                    <div className="size-8 rounded-lg bg-sidebar-primary flex items-center justify-center text-sidebar-primary-foreground shadow-lg shadow-sidebar-primary/20 shrink-0">
                        <Zap size={16} className="fill-current" />
                    </div>
                    <div>
                        <p className="text-[11px] font-bold text-sidebar-foreground flex items-center gap-1">
                            AURA AI <Sparkles size={8} className="text-sidebar-primary fill-sidebar-primary" />
                        </p>
                        <p className="text-[9px] text-sidebar-foreground/60 font-medium">Ready to optimize code</p>
                    </div>
                </div>
            </div>

            {/* Storage Progress Wrapper from Design */}
            <div className="p-4 border-t border-sidebar-border bg-sidebar-accent/30">
                <div className="bg-sidebar p-3 rounded-xl border border-sidebar-border shadow-sm">
                    <div className="flex justify-between items-center mb-1.5">
                        <span className="text-[9px] font-bold text-sidebar-foreground/50 uppercase tracking-widest">CLOUD CAPACITY</span>
                        <span className="text-[9px] font-bold text-sidebar-primary">42.8 GB / 100 GB</span>
                    </div>
                    <div className="w-full bg-sidebar-accent h-1.5 rounded-full overflow-hidden flex gap-0.5">
                        <div className="bg-sidebar-primary h-full w-[35%] rounded-l-full"></div>
                        <div className="bg-primary/30 h-full w-[7.8%] rounded-r-full"></div>
                    </div>
                </div>
            </div>
        </aside>
    );
}
