import { useMutation, useQueryClient } from "@tanstack/react-query";
import { FileNode } from "@/types";

export function useFileDragAndDrop(workspaceId: string) {
    const queryClient = useQueryClient();

    const updateFileMutation = useMutation({
        mutationFn: async ({ id, parentId }: { id: string; parentId: string | null }) => {
            const res = await fetch(`/api/workspaces/${workspaceId}/files/${id}`, {
                method: "PATCH",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ parentId }),
            });
            if (!res.ok) throw new Error("Failed to update item");
            return res.json();
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["workspace-files", workspaceId] });
        },
    });

    const handleDragStart = (e: React.DragEvent, nodeId: string) => {
        e.dataTransfer.setData("nodeId", nodeId);
    };

    const handleDragOver = (e: React.DragEvent) => {
        e.preventDefault();
        e.currentTarget.classList.add("bg-zinc-800/50");
    };

    const handleDragLeave = (e: React.DragEvent) => {
        e.currentTarget.classList.remove("bg-zinc-800/50");
    };

    const handleDrop = (e: React.DragEvent, targetParentId: string | null) => {
        e.preventDefault();
        e.currentTarget.classList.remove("bg-zinc-800/50");
        const nodeId = e.dataTransfer.getData("nodeId");

        if (nodeId && nodeId !== targetParentId) {
            updateFileMutation.mutate({ id: nodeId, parentId: targetParentId });
        }
    };

    return {
        handleDragStart,
        handleDragOver,
        handleDragLeave,
        handleDrop,
        isUpdating: updateFileMutation.isPending,
    };
}
