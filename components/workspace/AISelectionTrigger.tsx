"use client";

import { Sparkles, Type, Palette, Languages } from "lucide-react";
import { Button } from "@/components/ui/button";

interface AISelectionTriggerProps {
    visible: boolean;
    position: { x: number; y: number };
    onImprove?: () => void;
}

export function AISelectionTrigger({ visible, position, onImprove }: AISelectionTriggerProps) {
    if (!visible) return null;

    return (
        <div
            className="fixed z-50 flex items-center bg-card shadow-2xl shadow-primary/20 border border-border rounded-full p-1 animate-in fade-in zoom-in duration-200"
            style={{
                left: `${position.x}px`,
                top: `${position.y - 65}px`,
                transform: 'translateX(-50%)'
            }}
        >
            <Button
                onClick={onImprove}
                size="sm"
                className="h-8 gap-2 bg-primary hover:bg-primary/90 text-primary-foreground rounded-full px-4 shadow-lg shadow-primary/30 font-bold"
            >
                <Sparkles className="w-3.5 h-3.5" />
                <span className="text-xs">Improve</span>
            </Button>

            <div className="w-px h-5 bg-border mx-1.5" />

            <div className="flex items-center gap-0.5">
                <Button variant="ghost" size="icon" className="size-8 rounded-full text-muted-foreground hover:text-foreground" title="Summarize">
                    <Type className="w-4 h-4" />
                </Button>

                <Button variant="ghost" size="icon" className="size-8 rounded-full text-muted-foreground hover:text-foreground" title="Change Tone">
                    <Palette className="w-4 h-4" />
                </Button>

                <Button variant="ghost" size="icon" className="size-8 rounded-full text-muted-foreground hover:text-foreground" title="Translate">
                    <Languages className="w-4 h-4" />
                </Button>
            </div>
        </div>
    );
}
