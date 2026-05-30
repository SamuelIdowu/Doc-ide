"use client";

import Editor, { OnMount } from "@monaco-editor/react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { LucideSparkles, LucideCheck, LucideX } from "lucide-react";
import { useParams } from "next/navigation";
import { useEffect, useState, useCallback, useRef } from "react";
import FloatingToolbar from "./FloatingToolbar";
import { cn } from "@/utils/helpers";
import { supabase } from "@/lib/supabase";
import { useAIStore } from "@/store/ai-store";
import { useWorkspaceStore } from "@/store/workspaceStore";

// Simple debounce implementation
function useDebounceCallback<T extends (...args: any[]) => void>(callback: T, delay: number) {
    const timeoutRef = useRef<NodeJS.Timeout>(null);

    return useCallback((...args: Parameters<T>) => {
        if (timeoutRef.current) clearTimeout(timeoutRef.current);
        timeoutRef.current = setTimeout(() => {
            callback(...args);
        }, delay);
    }, [callback, delay]);
}

interface MonacoEditorProps {
    fileId: string;
    language?: string;
}

export default function MonacoEditor({
    fileId,
    language = "markdown",
}: MonacoEditorProps) {
    const { workspaceId } = useParams() as { workspaceId: string };
    const queryClient = useQueryClient();
    const [content, setContent] = useState<string>("");
    const {
        setSelectionText,
        selectionRange,
        setSelectionRange,
        triggerPosition,
        setTriggerPosition,
        improvedText,
        setImprovedText,
        isImproving,
        setIsImproving,
        applyPending,
        setApplyPending
    } = useAIStore();
    const { activeFileId } = useWorkspaceStore();

    const editorRef = useRef<any>(null);

    // Apply AI improvement if pending
    useEffect(() => {
        if (applyPending && improvedText && selectionRange && editorRef.current && activeFileId === fileId) {
            const op = {
                range: selectionRange,
                text: improvedText,
                forceMoveMarkers: true,
            };
            editorRef.current.executeEdits("ai-improve", [op]);

            // Reset AI selection state
            setApplyPending(false);
            setImprovedText(null);
            setSelectionText(null);
            setSelectionRange(null);
            setTriggerPosition(null);
        }
    }, [applyPending, improvedText, selectionRange, fileId, activeFileId]);

    // Fetch file content
    const { data: fileData, isLoading } = useQuery({
        queryKey: ["file-content", fileId],
        queryFn: async () => {
            const { data: { session } } = await supabase.auth.getSession();
            const res = await fetch(`/api/workspaces/${workspaceId}/files/${fileId}`, {
                headers: {
                    ...(session?.access_token ? { "Authorization": `Bearer ${session.access_token}` } : {})
                }
            });
            if (!res.ok) throw new Error("Failed to fetch file content");
            return res.json();
        },
    });

    useEffect(() => {
        if (fileData?.data?.content !== undefined) {
            setContent(fileData.data.content);
        }
    }, [fileData, fileId]);

    // Mutation for updating file content
    const updateFileMutation = useMutation({
        mutationFn: async (newContent: string) => {
            const { data: { session } } = await supabase.auth.getSession();
            const res = await fetch(`/api/workspaces/${workspaceId}/files/${fileId}`, {
                method: "PATCH",
                headers: {
                    "Content-Type": "application/json",
                    ...(session?.access_token ? { "Authorization": `Bearer ${session.access_token}` } : {})
                },
                body: JSON.stringify({ content: newContent }),
            });
            if (!res.ok) throw new Error("Failed to save file");
            return res.json();
        },
        onSuccess: (data) => {
            queryClient.setQueryData(["file-content", fileId], data);
        },
    });

    // Debounced save
    const debouncedSave = useDebounceCallback((val: string) => {
        updateFileMutation.mutate(val);
    }, 1000);

    const handleMount: OnMount = (editor) => {
        editorRef.current = editor;

        editor.onDidChangeCursorSelection((e) => {
            const range = e.selection;
            const text = editor.getModel()?.getValueInRange(range);

            if (text && text.trim().length > 0) {
                const endCoords = editor.getScrolledVisiblePosition({
                    lineNumber: range.startLineNumber,
                    column: range.startColumn,
                });

                if (endCoords) {
                    const editorRect = editor.getDomNode()?.getBoundingClientRect();
                    if (editorRect) {
                        setTriggerPosition({
                            x: editorRect.left + endCoords.left,
                            y: editorRect.top + endCoords.top,
                        });
                        setSelectionText(text);
                        setSelectionRange(range);
                    }
                }
            } else {
                setTriggerPosition(null);
                setSelectionText(null);
                setSelectionRange(null);
            }
        });
    };

    const handleChange = (val: string | undefined) => {
        const newValue = val ?? "";
        setContent(newValue);
        debouncedSave(newValue);
    };

    if (isLoading) {
        return <div className="h-full bg-zinc-50 dark:bg-zinc-950 flex items-center justify-center text-zinc-400 italic">Loading file...</div>;
    }

    return (
        <div className="relative h-full w-full bg-zinc-50 dark:bg-zinc-950 flex flex-col overflow-y-auto custom-scrollbar">
            <FloatingToolbar />

            <div className="flex-1 p-12 lg:px-24 xl:px-48 flex flex-col items-center">
                <div className="w-full max-w-3xl bg-white dark:bg-zinc-900 p-16 shadow-sm border border-zinc-200 dark:border-zinc-800 min-h-[1100px] rounded-sm relative">
                    <Editor
                        height="1000px"
                        language={language}
                        value={content}
                        theme="vs-dark"
                        onChange={handleChange}
                        onMount={handleMount}
                        options={{
                            fontSize: 16,
                            lineHeight: 1.8,
                            minimap: { enabled: false },
                            wordWrap: "on",
                            scrollBeyondLastLine: false,
                            padding: { top: 0, bottom: 0 },
                            renderLineHighlight: "none",
                            smoothScrolling: true,
                            fontFamily: 'Inter, sans-serif',
                            fontWeight: '400',
                            cursorStyle: 'line-thin',
                            cursorBlinking: 'smooth',
                        }}
                    />
                </div>
            </div>
        </div>
    );
}
