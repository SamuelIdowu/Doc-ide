import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { FileNode, CreateFileParams } from "@/types";
import { supabase } from "@/lib/supabase";

export function useFileOperations(workspaceId: string) {
    const queryClient = useQueryClient();

    const { data: filesData, isLoading } = useQuery({
        queryKey: ["workspace-files", workspaceId],
        queryFn: async () => {
            const { data: { session } } = await supabase.auth.getSession();
            const res = await fetch(`/api/workspaces/${workspaceId}/files`, {
                headers: {
                    ...(session?.access_token ? { "Authorization": `Bearer ${session.access_token}` } : {})
                }
            });
            if (!res.ok) throw new Error("Failed to fetch files");
            return res.json() as Promise<{ data: FileNode[] }>;
        },
    });

    const createFileMutation = useMutation({
        mutationFn: async (params: CreateFileParams) => {
            const { data: { session } } = await supabase.auth.getSession();
            const res = await fetch(`/api/workspaces/${workspaceId}/files`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    ...(session?.access_token ? { "Authorization": `Bearer ${session.access_token}` } : {})
                },
                body: JSON.stringify(params),
            });
            if (!res.ok) throw new Error("Failed to create item");
            return res.json();
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["workspace-files", workspaceId] });
        },
    });

    const updateFileMutation = useMutation({
        mutationFn: async ({ fileId, params }: { fileId: string; params: Partial<FileNode> }) => {
            const { data: { session } } = await supabase.auth.getSession();
            const res = await fetch(`/api/workspaces/${workspaceId}/files/${fileId}`, {
                method: "PATCH",
                headers: {
                    "Content-Type": "application/json",
                    ...(session?.access_token ? { "Authorization": `Bearer ${session.access_token}` } : {})
                },
                body: JSON.stringify(params),
            });
            if (!res.ok) throw new Error("Failed to update item");
            return res.json();
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["workspace-files", workspaceId] });
        },
    });

    const deleteFileMutation = useMutation({
        mutationFn: async (fileId: string) => {
            const { data: { session } } = await supabase.auth.getSession();
            const res = await fetch(`/api/workspaces/${workspaceId}/files/${fileId}`, {
                method: "DELETE",
                headers: {
                    ...(session?.access_token ? { "Authorization": `Bearer ${session.access_token}` } : {})
                }
            });
            if (!res.ok) throw new Error("Failed to delete item");
            return res.json();
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["workspace-files", workspaceId] });
        },
    });

    return {
        files: filesData?.data || [],
        isLoading,
        createFile: createFileMutation.mutate,
        isCreating: createFileMutation.isPending,
        updateFile: updateFileMutation.mutate,
        isUpdating: updateFileMutation.isPending,
        deleteFile: deleteFileMutation.mutate,
        isDeleting: deleteFileMutation.isPending,
    };
}
