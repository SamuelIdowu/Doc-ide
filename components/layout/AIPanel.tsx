"use client";

import { useAIStore, AIScope } from "@/store/ai-store";
import { cn } from "@/utils/helpers";
import { useParams } from "next/navigation";
import { useState, useRef, useEffect } from "react";
import { supabase } from "@/lib/supabase";
import {
    LucideX,
    LucideSend,
    LucideTrash2,
    LucideLayers,
    LucideFile,
    LucideFolder,
    LucideGlobe,
    Sparkles,
    Bot,
    ArrowUp,
    ArrowRight,
    MessageSquare,
    Zap,
    Cpu,
    Layers,
    File
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useWorkspaceStore } from "@/store/workspaceStore";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Textarea } from "@/components/ui/textarea";

export default function AIPanel() {
    const { workspaceId } = useParams() as { workspaceId: string };
    const { isOpen, setIsOpen, messages, addMessage, clearMessages, scope, setScope } = useAIStore();
    const [input, setInput] = useState("");
    const [isLoading, setIsLoading] = useState(false);
    const scrollRef = useRef<HTMLDivElement>(null);
    const { activeFileId } = useWorkspaceStore();

    const currentMessages = messages[workspaceId] || [];

    // Auto-scroll to bottom of chat
    useEffect(() => {
        if (scrollRef.current) {
            const scrollContainer = scrollRef.current.querySelector('[data-radix-scroll-area-viewport]');
            if (scrollContainer) {
                scrollContainer.scrollTop = scrollContainer.scrollHeight;
            }
        }
    }, [currentMessages, isOpen]);

    if (!isOpen) return null;

    const performCompletion = async (prompt: string, currentScope: AIScope) => {
        if (!prompt.trim() || isLoading) return;

        const userMessage = { role: "user" as const, content: prompt };
        addMessage(workspaceId, userMessage);
        setIsLoading(true);

        try {
            const { data: { session } } = await supabase.auth.getSession();
            const res = await fetch("/api/ai/completion", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    ...(session?.access_token ? { "Authorization": `Bearer ${session.access_token}` } : {})
                },
                body: JSON.stringify({
                    prompt: prompt,
                    workspaceId,
                    scope: currentScope,
                    id: currentScope === "file" ? activeFileId : workspaceId,
                }),
            });

            const data = await res.json();
            if (data.text) {
                addMessage(workspaceId, { role: "assistant", content: data.text });
            }
        } catch (error) {
            console.error("Chat failed", error);
        } finally {
            setIsLoading(false);
        }
    };

    const handleSend = async () => {
        await performCompletion(input, scope);
        setInput("");
    };

    const ScopeSelector = () => (
        <div className="flex items-center gap-1.5 p-2 bg-muted/30 border-b border-border">
            <button
                onClick={() => setScope("workspace")}
                className={cn(
                    "flex-1 flex items-center justify-center gap-1.5 py-1.5 rounded-lg text-[10px] font-bold transition-all border",
                    scope === "workspace"
                        ? "bg-primary text-primary-foreground border-primary shadow-sm"
                        : "bg-background text-muted-foreground border-border hover:border-primary/50"
                )}
            >
                <LucideGlobe size={12} />
                WORKSPACE
            </button>
            <button
                onClick={() => setScope("file")}
                disabled={!activeFileId}
                className={cn(
                    "flex-1 flex items-center justify-center gap-1.5 py-1.5 rounded-lg text-[10px] font-bold transition-all border",
                    scope === "file"
                        ? "bg-primary text-primary-foreground border-primary shadow-sm"
                        : "bg-background text-muted-foreground border-border hover:border-primary/50 disabled:opacity-50 disabled:cursor-not-allowed"
                )}
            >
                <LucideFile size={12} />
                CURRENT FILE
            </button>
        </div>
    );

    return (
        <aside className="w-80 border-l border-border bg-card flex flex-col shrink-0 animate-in slide-in-from-right duration-300 z-30 font-sans shadow-2xl">
            <Tabs defaultValue="chat" className="w-full flex flex-col flex-1 overflow-hidden">
                <TabsList className="w-full h-14 rounded-none bg-muted/30 p-0 border-b border-border shrink-0">
                    <TabsTrigger value="improve" className="flex-1 h-full rounded-none data-[state=active]:bg-primary/5 data-[state=active]:text-primary data-[state=active]:border-b-2 data-[state=active]:border-primary transition-all text-[10px] font-black uppercase tracking-widest text-muted-foreground">
                        <div className="flex flex-col items-center">
                            <Zap size={14} className="mb-0.5" />
                            Improve
                        </div>
                    </TabsTrigger>
                    <TabsTrigger value="analyze" className="flex-1 h-full rounded-none data-[state=active]:bg-primary/5 data-[state=active]:text-primary data-[state=active]:border-b-2 data-[state=active]:border-primary transition-all text-[10px] font-black uppercase tracking-widest text-muted-foreground">
                        <div className="flex flex-col items-center">
                            <Cpu size={14} className="mb-0.5" />
                            Analyze
                        </div>
                    </TabsTrigger>
                    <TabsTrigger value="chat" className="flex-1 h-full rounded-none data-[state=active]:bg-primary/5 data-[state=active]:text-primary data-[state=active]:border-b-2 data-[state=active]:border-primary transition-all text-[10px] font-black uppercase tracking-widest text-muted-foreground">
                        <div className="flex flex-col items-center">
                            <MessageSquare size={14} className="mb-0.5" />
                            Chat
                        </div>
                    </TabsTrigger>
                </TabsList>

                <TabsContent value="chat" className="flex-1 flex flex-col overflow-hidden m-0 outline-none">
                    <ScopeSelector />
                    <ScrollArea ref={scrollRef} className="flex-1 p-4 bg-muted/20">
                        <div className="space-y-6">
                            {/* Welcome / Suggestions Card */}
                            {currentMessages.length === 0 && (
                                <div className="p-5 bg-card border border-border rounded-2xl shadow-sm animate-in fade-in zoom-in duration-500">
                                    <h3 className="text-[10px] font-black text-muted-foreground mb-5 flex items-center gap-2 tracking-[0.2em] uppercase">
                                        <Sparkles className="size-4 text-primary" />
                                        Smart Actions
                                    </h3>
                                    <div className="space-y-2.5">
                                        {[
                                            { text: "Summarize entire workspace", icon: <Layers size={14} /> },
                                            { text: "Check for contradictions", icon: <Zap size={14} /> },
                                            { text: "Generate cross-file outline", icon: <File size={14} /> }
                                        ].map((task) => (
                                            <button
                                                key={task.text}
                                                onClick={() => setInput(task.text)}
                                                className="w-full text-left px-4 py-3 bg-muted border border-border rounded-xl hover:border-primary/50 hover:bg-primary/5 transition-all flex items-center justify-between group shadow-sm active:scale-[0.98]"
                                            >
                                                <div className="flex items-center gap-3">
                                                    <span className="text-muted-foreground group-hover:text-primary transition-colors">{task.icon}</span>
                                                    <span className="text-[12px] font-semibold text-foreground group-hover:text-primary transition-colors">{task.text}</span>
                                                </div>
                                                <ArrowRight className="size-3.5 text-muted-foreground group-hover:text-primary transition-colors translate-x-0 group-hover:translate-x-1" />
                                            </button>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {currentMessages.map((m, i) => (
                                <div key={i} className={cn("flex flex-col gap-3", m.role === "user" ? "items-end" : "items-start animate-in fade-in slide-in-from-left-2 duration-300")}>
                                    {m.role === "assistant" && (
                                        <div className="flex items-center gap-2 px-1">
                                            <Avatar className="size-6 border border-primary/20 shadow-lg shadow-primary/20 rotate-3">
                                                <AvatarImage src="" />
                                                <AvatarFallback className="bg-primary text-white">
                                                    <Bot className="size-4" />
                                                </AvatarFallback>
                                            </Avatar>
                                            <span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">AURA AI</span>
                                            <div className="size-1 rounded-full bg-green-500" />
                                        </div>
                                    )}
                                    <div className={cn(
                                        "max-w-[100%] rounded-2xl p-4 text-[13px] leading-relaxed shadow-sm border",
                                        m.role === "user"
                                            ? "bg-primary text-primary-foreground font-medium border-primary/20 shadow-primary/20"
                                            : "bg-card border-border text-foreground"
                                    )}>
                                        {m.content}
                                    </div>
                                </div>
                            ))}

                            {isLoading && (
                                <div className="flex flex-col items-start gap-3 animate-pulse">
                                    <div className="flex items-center gap-2 px-1">
                                        <div className="size-6 bg-muted rounded-lg" />
                                        <div className="h-2 w-20 bg-muted rounded" />
                                    </div>
                                    <div className="w-[100%] h-24 bg-card border border-border rounded-2xl shadow-inner-sm" />
                                </div>
                            )}
                        </div>
                    </ScrollArea>
                </TabsContent>

                <TabsContent value="improve" className="flex-1 p-4 m-0 outline-none">
                    <div className="flex items-center justify-center h-full text-muted-foreground text-xs">
                        Improve tools coming soon...
                    </div>
                </TabsContent>

                <TabsContent value="analyze" className="flex-1 p-4 m-0 outline-none overflow-y-auto bg-muted/20">
                    <div className="space-y-4">
                        <div className="p-4 bg-card border border-border rounded-xl shadow-sm">
                            <h4 className="text-[10px] font-black uppercase tracking-[0.2em] text-primary mb-3">Project Insights</h4>
                            <div className="space-y-2">
                                {[
                                    { label: "Summarize Project", icon: <LucideLayers size={14} />, prompt: "Provide a comprehensive summary of the entire workspace project structure and its main components." },
                                    { label: "Find Contradictions", icon: <LucideTrash2 size={14} />, prompt: "Analyze the workspace for any contradictions or conflicting information across different files." },
                                    { label: "Extract TODOs", icon: <MessageSquare size={14} />, prompt: "Identify and list all action items, TODOs, and project goals mentioned across the workspace." }
                                ].map((tool) => (
                                    <button
                                        key={tool.label}
                                        onClick={async () => {
                                            if (isLoading) return;
                                            await performCompletion(tool.prompt, "workspace");
                                            // Optional: switch to chat tab to see result
                                            const chatTab = document.querySelector('[data-value="chat"]') as HTMLElement;
                                            if (chatTab) chatTab.click();
                                        }}
                                        className="w-full flex items-center justify-between p-3 bg-muted border border-border rounded-lg hover:border-primary/50 hover:bg-primary/5 transition-all group"
                                    >
                                        <div className="flex items-center gap-3">
                                            <span className="text-muted-foreground group-hover:text-primary transition-colors">{tool.icon}</span>
                                            <span className="text-xs font-semibold text-foreground group-hover:text-primary transition-colors">{tool.label}</span>
                                        </div>
                                        <ArrowRight className="size-3 text-muted-foreground group-hover:text-primary transition-colors" />
                                    </button>
                                ))}
                            </div>
                        </div>

                        <div className="p-4 bg-card border border-border rounded-xl shadow-sm opacity-50 cursor-not-allowed">
                            <h4 className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground mb-3">Advanced Tools</h4>
                            <p className="text-[10px] text-muted-foreground">Semantic search and code analysis coming soon.</p>
                        </div>
                    </div>
                </TabsContent>
            </Tabs>

            {/* AI Input Chat */}
            <div className="p-5 border-t border-border bg-card shadow-[0_-8px_30px_rgba(0,0,0,0.04)] relative">
                <div className="relative group">
                    <Textarea
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        onKeyDown={(e) => {
                            if (e.key === "Enter" && !e.shiftKey) {
                                e.preventDefault();
                                handleSend();
                            }
                        }}
                        className="w-full bg-muted border border-border rounded-2xl px-5 py-4 text-[13px] focus:ring-2 focus:ring-primary/20 focus:border-primary/50 focus:bg-card resize-none placeholder:text-muted-foreground outline-none transition-all duration-300 min-h-[120px] shadow-sm font-medium"
                        placeholder="Ask AURA to help with your project..."
                    />
                    <div className="absolute bottom-4 right-4 flex items-center gap-3 pointer-events-none">
                        <span className="text-[9px] font-bold text-muted-foreground uppercase tracking-widest opacity-0 group-focus-within:opacity-100 transition-opacity translate-x-2 group-focus-within:translate-x-0 duration-300">Enter to send</span>
                        <Button
                            onClick={(e) => {
                                e.preventDefault();
                                handleSend();
                            }}
                            disabled={!input.trim() || isLoading}
                            size="icon"
                            className="h-10 w-10 rounded-xl bg-primary hover:bg-primary/90 text-primary-foreground shadow-xl shadow-primary/20 transition-all hover:scale-110 active:scale-95 disabled:scale-100 disabled:opacity-50 pointer-events-auto"
                        >
                            <ArrowUp className="size-5 stroke-[2.5]" />
                        </Button>
                    </div>
                </div>
                {/* Visual Accent */}
                <div className="absolute top-0 left-1/2 -translate-x-1/2 h-0.5 w-12 bg-primary/20 rounded-full" />
            </div>
        </aside>
    );
}
