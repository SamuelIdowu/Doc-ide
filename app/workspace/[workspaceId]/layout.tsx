import type { ReactNode } from "react";
import AIPanel from "@/components/layout/AIPanel";

export default function WorkspaceLayout({ children }: { children: ReactNode }) {
    return (
        <div className="flex h-screen w-full bg-background overflow-hidden relative">
            <div className="flex-1 flex flex-col min-w-0 bg-background relative z-0">
                {children}
            </div>
        </div>
    );
}
