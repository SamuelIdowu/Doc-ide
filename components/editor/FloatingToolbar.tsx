"use client";

import {
    Bold,
    Italic,
    Underline,
    List,
    Quote,
    Sparkles,
    Highlighter,
    Type,
    Heading // Added Heading import
} from "lucide-react";
import { cn } from "@/utils/helpers";

export default function FloatingToolbar() {
    return (
        <div className="absolute top-16 left-1/2 -translate-x-1/2 z-10 flex items-center bg-card/90 backdrop-blur-md shadow-2xl border border-border rounded-2xl px-2 py-1.5 gap-1.5 animate-in fade-in slide-in-from-top-4 duration-300">
            <div className="flex items-center gap-0.5 border-r border-border pr-1.5">
                <button className="p-2 hover:bg-muted rounded-xl text-muted-foreground hover:text-primary transition-all active:scale-95" title="Bold">
                    <Bold className="w-4 h-4" />
                </button>
                <button className="p-2 hover:bg-muted rounded-xl text-muted-foreground hover:text-primary transition-all active:scale-95" title="Italic">
                    <Italic className="w-4 h-4" />
                </button>
                <button className="p-2 hover:bg-muted rounded-xl text-muted-foreground hover:text-primary transition-all active:scale-95" title="Underline">
                    <Underline className="w-4 h-4" />
                </button>
            </div>

            <div className="flex items-center gap-0.5 border-r border-border pr-1.5">
                <button className="p-2 hover:bg-muted rounded-xl text-muted-foreground hover:text-primary transition-all active:scale-95" title="List">
                    <List className="w-4 h-4" />
                </button>
                <button className="p-2 hover:bg-muted rounded-xl text-muted-foreground hover:text-primary transition-all active:scale-95" title="Quote">
                    <Quote className="w-4 h-4" />
                </button>
                <button className="p-2 hover:bg-muted rounded-xl text-muted-foreground hover:text-primary transition-all active:scale-95" title="Heading">
                    <Heading className="w-4 h-4" />
                </button>
            </div>

            <div className="flex items-center gap-1 pl-1">
                <button className="flex items-center gap-2 px-4 py-2 bg-primary text-white rounded-xl text-[11px] font-black tracking-wider transition-all hover:scale-105 active:scale-95 shadow-lg shadow-primary/20">
                    <Sparkles size={14} className="fill-white" />
                    AURA AI
                </button>
            </div>
        </div>
    );
}
