import { create } from "zustand";
import { persist } from "zustand/middleware";

interface Message {
    role: "user" | "assistant";
    content: string;
}

export type AIScope = "selection" | "file" | "workspace";

interface AIState {
    isOpen: boolean;
    messages: Record<string, Message[]>; // workspaceId -> messages
    scope: AIScope;
    activeId: string | null; // fileId or workspaceId
    selectionText: string | null;
    selectionRange: any | null; // Monaco range
    triggerPosition: { x: number; y: number } | null;
    improvedText: string | null;
    isImproving: boolean;
    applyPending: boolean;
    setIsOpen: (isOpen: boolean) => void;
    setScope: (scope: AIScope) => void;
    setActiveId: (id: string | null) => void;
    setSelectionText: (text: string | null) => void;
    setSelectionRange: (range: any | null) => void;
    setTriggerPosition: (pos: { x: number; y: number } | null) => void;
    setImprovedText: (text: string | null) => void;
    setIsImproving: (isImproving: boolean) => void;
    setApplyPending: (pending: boolean) => void;
    addMessage: (workspaceId: string, message: Message) => void;
    clearMessages: (workspaceId: string) => void;
}

export const useAIStore = create<AIState>()(
    persist(
        (set) => ({
            isOpen: false,
            messages: {},
            scope: "workspace",
            activeId: null,
            selectionText: null,
            selectionRange: null,
            triggerPosition: null,
            improvedText: null,
            isImproving: false,
            applyPending: false,
            setIsOpen: (isOpen) => set({ isOpen }),
            setScope: (scope) => set({ scope }),
            setActiveId: (activeId) => set({ activeId }),
            setSelectionText: (selectionText) => set({ selectionText }),
            setSelectionRange: (selectionRange) => set({ selectionRange }),
            setTriggerPosition: (triggerPosition) => set({ triggerPosition }),
            setImprovedText: (improvedText) => set({ improvedText }),
            setIsImproving: (isImproving) => set({ isImproving }),
            setApplyPending: (applyPending) => set({ applyPending }),
            addMessage: (workspaceId, message) =>
                set((state) => ({
                    messages: {
                        ...state.messages,
                        [workspaceId]: [...(state.messages[workspaceId] || []), message],
                    },
                })),
            clearMessages: (workspaceId) =>
                set((state) => ({
                    messages: {
                        ...state.messages,
                        [workspaceId]: [],
                    },
                })),
        }),
        {
            name: "docide-ai-store",
        }
    )
);
