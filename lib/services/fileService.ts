import { supabase } from "../supabase";
import { FileNode, CreateFileParams } from "@/types";

export const fileService = {
    async getFiles(workspaceId: string): Promise<FileNode[]> {
        const { data, error } = await supabase
            .from("files")
            .select("*")
            .eq("workspace_id", workspaceId)
            .order("type", { ascending: false })
            .order("name", { ascending: true });

        if (error) throw error;
        return data || [];
    },

    async getFile(workspaceId: string, fileId: string): Promise<FileNode> {
        const { data, error } = await supabase
            .from("files")
            .select("*")
            .eq("id", fileId)
            .eq("workspace_id", workspaceId)
            .single();

        if (error) throw error;
        return data;
    },

    async createFile(workspaceId: string, params: CreateFileParams): Promise<FileNode> {
        const { data, error } = await supabase
            .from("files")
            .insert({
                workspace_id: workspaceId,
                name: params.name,
                type: params.type,
                parent_id: params.parentId,
                content: params.type === "file" ? (params.content || "") : null,
            })
            .select()
            .single();

        if (error) throw error;
        return data;
    },

    async updateFile(workspaceId: string, fileId: string, params: Partial<FileNode>): Promise<FileNode> {
        const { data, error } = await supabase
            .from("files")
            .update({
                ...params,
                updated_at: new Date().toISOString(),
            })
            .eq("id", fileId)
            .eq("workspace_id", workspaceId)
            .select()
            .single();

        if (error) throw error;
        return data;
    },

    async deleteFile(workspaceId: string, fileId: string): Promise<void> {
        const { error } = await supabase
            .from("files")
            .delete()
            .eq("id", fileId)
            .eq("workspace_id", workspaceId);

        if (error) throw error;
    },

    async restoreSnapshot(workspaceId: string, snapshotId: string): Promise<void> {
        // 1. Fetch the snapshot
        const { data: snapshot, error: snapshotError } = await supabase
            .from("snapshots")
            .select("state")
            .eq("id", snapshotId)
            .eq("workspace_id", workspaceId)
            .single();

        if (snapshotError) throw snapshotError;
        if (!snapshot || !snapshot.state) throw new Error("Snapshot not found or invalid");

        const filesToRestore = (snapshot.state as any).files;

        // 2. Clear current files
        const { error: deleteError } = await supabase
            .from("files")
            .delete()
            .eq("workspace_id", workspaceId);

        if (deleteError) throw deleteError;

        // 3. Insert files from snapshot (Folders first for parent_id consistency)
        if (filesToRestore && filesToRestore.length > 0) {
            // Sort by type (folders first) to ensure parent entities exist before children
            const sortedFiles = [...filesToRestore].sort((a, b) => {
                if (a.type === "folder" && b.type === "file") return -1;
                if (a.type === "file" && b.type === "folder") return 1;
                return 0;
            });

            // Map and insert
            const formattedFiles = sortedFiles.map((f: any) => ({
                id: f.id,
                workspace_id: f.workspace_id,
                parent_id: f.parent_id,
                name: f.name,
                type: f.type,
                content: f.content,
                created_at: f.created_at,
                updated_at: f.updated_at
            }));

            const { error: insertError } = await supabase
                .from("files")
                .insert(formattedFiles);

            if (insertError) throw insertError;
        }
    }
};
