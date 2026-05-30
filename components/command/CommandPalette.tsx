"use client";

import { useState, useEffect } from "react";
import { Search } from "lucide-react";
import { Dialog, DialogContent } from "@/components/ui/dialog";

interface CommandPaletteProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
}

const COMMANDS = [
    { label: "New File", shortcut: "N", action: () => { } },
    { label: "Open Workspace", shortcut: "O", action: () => { } },
    { label: "Toggle AI Panel", shortcut: "A", action: () => { } },
    { label: "Search Files", shortcut: "F", action: () => { } },
];

export default function CommandPalette({ open, onOpenChange }: CommandPaletteProps) {
    const [query, setQuery] = useState("");

    const filtered = COMMANDS.filter((cmd) =>
        cmd.label.toLowerCase().includes(query.toLowerCase())
    );

    useEffect(() => {
        if (!open) setQuery("");
    }, [open]);

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="bg-card border-border p-0 gap-0 max-w-lg">
                <div className="flex items-center border-b border-border px-4 py-3 gap-3">
                    <Search className="w-4 h-4 text-muted-foreground shrink-0" />
                    <input
                        autoFocus
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        placeholder="Type a command or search..."
                        className="flex-1 bg-transparent text-sm text-foreground placeholder:text-muted-foreground/50 outline-none"
                    />
                </div>
                <div className="max-h-96 overflow-y-auto p-2">
                    <ul className="space-y-1">
                        {filtered.length === 0 ? (
                            <li className="px-4 py-3 text-xs text-muted-foreground">No commands found.</li>
                        ) : (
                            filtered.map((cmd, idx) => (
                                <li
                                    key={idx}
                                    onClick={() => {
                                        cmd.action();
                                        onOpenChange(false);
                                    }}
                                    className="flex items-center justify-between px-4 py-2 text-sm text-foreground hover:bg-muted cursor-pointer transition-colors rounded-lg group"
                                >
                                    <div className="flex items-center gap-3">
                                        {/* Assuming cmd.icon exists or is handled elsewhere, otherwise this will error */}
                                        {/* <cmd.icon className="w-4 h-4 text-muted-foreground group-hover:text-primary transition-colors" /> */}
                                        <span className="font-medium">{cmd.label}</span>
                                    </div>
                                    <kbd className="text-[10px] bg-muted border border-border rounded px-1.5 py-0.5 text-muted-foreground font-mono">
                                        ⌘{cmd.shortcut}
                                    </kbd>
                                </li>
                            ))
                        )}
                    </ul>
                </div>
            </DialogContent>
        </Dialog>
    );
}
