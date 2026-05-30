"use client";

import { X, Sparkles, CheckCircle, Trash2 } from "lucide-react";
import { cn } from "@/utils/helpers";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
    DialogFooter,
} from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";

interface AIDiffViewProps {
    isOpen: boolean;
    onClose: () => void;
    originalText: string;
    suggestedText: string;
    onApply: () => void;
    onDiscard: () => void;
}

export function AIDiffView({ isOpen, onClose, originalText, suggestedText, onApply, onDiscard }: AIDiffViewProps) {
    return (
        <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
            <DialogContent className="max-w-6xl w-[95vw] h-[85vh] p-0 gap-0 overflow-hidden bg-card border-border">
                <DialogHeader className="px-6 py-4 border-b border-border flex flex-row items-center justify-between space-y-0">
                    <div className="flex flex-col gap-1 text-left">
                        <div className="flex items-center gap-2">
                            <Sparkles className="w-5 h-5 text-primary" />
                            <DialogTitle className="text-xl font-bold">Review AI Suggestions</DialogTitle>
                        </div>
                        <DialogDescription className="text-sm text-muted-foreground">
                            Comparing original text with AI improvements for clarity and tone.
                        </DialogDescription>
                    </div>
                </DialogHeader>

                <Tabs defaultValue="side-by-side" className="flex-1 flex flex-col overflow-hidden">
                    <div className="px-6 bg-muted/30 border-b border-border">
                        <TabsList className="bg-transparent h-auto p-0 gap-8">
                            <TabsTrigger
                                value="side-by-side"
                                className="border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent rounded-none px-2 py-3 text-sm font-bold shadow-none"
                            >
                                Side-by-Side
                            </TabsTrigger>
                            <TabsTrigger
                                value="unified"
                                className="border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent rounded-none px-2 py-3 text-sm font-bold shadow-none"
                            >
                                Unified
                            </TabsTrigger>
                        </TabsList>
                    </div>

                    <TabsContent value="side-by-side" className="flex-1 overflow-hidden m-0">
                        <div className="flex h-full">
                            <div className="flex-1 border-r border-border flex flex-col">
                                <div className="px-4 py-2 bg-muted text-[10px] font-black uppercase tracking-widest text-muted-foreground">Original</div>
                                <div className="p-6 font-mono text-sm leading-loose overflow-y-auto h-full space-y-4 bg-muted/10">
                                    <div className="bg-red-500/10 p-3 rounded-lg border-l-4 border-red-500">
                                        <span className="text-red-700 dark:text-red-400 line-through text-sm">{originalText}</span>
                                    </div>
                                </div>
                            </div>
                            <div className="flex-1 flex flex-col">
                                <div className="px-4 py-2 bg-muted text-[10px] font-black uppercase tracking-widest text-primary flex items-center gap-2">
                                    <Sparkles className="w-3 h-3" /> Suggested Improvement
                                </div>
                                <div className="p-6 font-mono text-sm leading-loose overflow-y-auto h-full space-y-4">
                                    <div className="bg-green-500/10 p-3 rounded-lg border-l-4 border-green-500 shadow-sm shadow-green-500/5">
                                        <span className="text-green-700 dark:text-green-400 text-sm">{suggestedText}</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </TabsContent>

                    <TabsContent value="unified" className="flex-1 overflow-auto m-0 p-6">
                        <div className="max-w-4xl mx-auto space-y-4 font-mono text-sm leading-loose">
                            <div className="bg-red-500/10 p-3 rounded-lg border-l-4 border-red-500 transition-colors">
                                <span className="text-red-700 dark:text-red-400 line-through">{originalText}</span>
                            </div>
                            <div className="bg-green-500/10 p-3 rounded-lg border-l-4 border-green-500 transition-colors">
                                <span className="text-green-700 dark:text-green-400">{suggestedText}</span>
                            </div>
                        </div>
                    </TabsContent>
                </Tabs>

                <DialogFooter className="p-6 bg-card border-t border-border flex flex-row items-center justify-between sm:justify-between space-x-0">
                    <div className="flex items-center gap-4 text-[10px] font-bold uppercase tracking-wider text-muted-foreground hidden sm:flex">
                        <div className="flex items-center gap-1.5">
                            <span className="w-2.5 h-2.5 rounded-sm bg-red-100 dark:bg-red-900/40 border border-red-300 dark:border-red-800"></span>
                            <span>Deletions</span>
                        </div>
                        <div className="flex items-center gap-1.5">
                            <span className="w-2.5 h-2.5 rounded-sm bg-green-100 dark:bg-green-900/40 border border-green-300 dark:border-green-800"></span>
                            <span>Additions</span>
                        </div>
                    </div>
                    <div className="flex gap-3 w-full sm:w-auto">
                        <Button
                            variant="outline"
                            onClick={onDiscard}
                            className="flex-1 sm:flex-none px-6 font-bold"
                        >
                            <Trash2 className="w-4 h-4 mr-2" />
                            Discard
                        </Button>
                        <Button
                            onClick={onApply}
                            className="flex-1 sm:flex-none px-8 font-bold shadow-lg shadow-primary/20 bg-primary text-primary-foreground hover:bg-primary/90"
                        >
                            <CheckCircle className="w-4 h-4 mr-2" />
                            Apply Changes
                        </Button>
                    </div>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
