import { create } from "zustand";

interface WorkspaceState {
    activeFileId: string | null;
    activeWorkspaceId: string | null;
    openFileIds: string[];
    splitActiveFileId: string | null;
    isSplitView: boolean;
    fileMetadata: Record<string, { name: string }>;
    rightSidebar: "search" | "snapshots" | "none";
    setActiveFile: (id: string | null) => void;
    setActiveWorkspace: (id: string | null) => void;
    openFile: (id: string, name: string) => void;
    closeFile: (id: string) => void;
    toggleSplitView: () => void;
    setSplitActiveFile: (id: string | null) => void;
    setRightSidebar: (sidebar: "search" | "snapshots" | "none") => void;
    clearActiveFile: () => void;
}

export const useWorkspaceStore = create<WorkspaceState>((set) => ({
    activeFileId: null,
    activeWorkspaceId: null,
    openFileIds: [],
    splitActiveFileId: null,
    isSplitView: false,
    rightSidebar: "none",
    fileMetadata: {},
    setActiveFile: (id) => set({ activeFileId: id }),
    setActiveWorkspace: (id) => set({ activeWorkspaceId: id }),
    openFile: (id, name) =>
        set((state) => ({
            openFileIds: state.openFileIds.includes(id)
                ? state.openFileIds
                : [...state.openFileIds, id],
            activeFileId: id,
            fileMetadata: { ...state.fileMetadata, [id]: { name } },
        })),
    closeFile: (id) =>
        set((state) => {
            const newOpenIds = state.openFileIds.filter((fid) => fid !== id);
            const { [id]: _, ...newMetadata } = state.fileMetadata;
            return {
                openFileIds: newOpenIds,
                activeFileId: state.activeFileId === id ? (newOpenIds[0] ?? null) : state.activeFileId,
                splitActiveFileId: state.splitActiveFileId === id ? null : state.splitActiveFileId,
                fileMetadata: newMetadata,
            };
        }),
    toggleSplitView: () => set((state) => ({ isSplitView: !state.isSplitView })),
    setSplitActiveFile: (id) => set({ splitActiveFileId: id }),
    setRightSidebar: (sidebar) => set({ rightSidebar: sidebar }),
    clearActiveFile: () => set({ activeFileId: null, openFileIds: [] }),
}));
