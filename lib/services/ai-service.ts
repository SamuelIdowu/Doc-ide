import { supabase } from "../supabase";
import { retrieveRelevantFiles } from "../retrieval";
import { limitContextSize } from "./chunking";

export interface AIContext {
    id: string; // fileId, folderId, or workspaceId
    type: "selection" | "file" | "folder" | "workspace";
    selection?: string;
    workspaceId: string;
}

/**
 * Orchestrates content retrieval based on the requested scope.
 */
export async function getAIScopeContent(context: AIContext): Promise<string> {
    let rawContent = "";
    switch (context.type) {
        case "selection":
            rawContent = context.selection || "";
            break;
        case "file":
            rawContent = await getFileContent(context.id);
            break;
        case "folder":
            rawContent = await getFolderContent(context.id);
            break;
        case "workspace":
            rawContent = await getWorkspaceContent(context.workspaceId, context.selection || "");
            break;
        default:
            throw new Error(`Unsupported scope type: ${context.type}`);
    }

    return limitContextSize(rawContent);
}

async function getFileContent(fileId: string): Promise<string> {
    const { data, error } = await supabase
        .from("files")
        .select("name, content")
        .eq("id", fileId)
        .single();

    if (error) throw new Error(`Failed to fetch file: ${error.message}`);
    if (!data) return "";

    return `--- FILE: ${data.name} ---\n${data.content}\n`;
}

async function getFolderContent(folderId: string): Promise<string> {
    // Fetch all files in the workspace to filter descendants in memory (avoids N+1 queries)
    const { data: allFiles, error } = await supabase
        .from("files")
        .select("id, name, type, content, parent_id");

    if (error) throw new Error(`Failed to fetch workspace contents: ${error.message}`);

    const descendants: any[] = [];
    const findDescendants = (pid: string, depth = 0) => {
        if (depth > 5) return;
        const children = allFiles.filter(f => f.parent_id === pid);
        for (const child of children) {
            if (child.type === "file") {
                descendants.push(child);
            } else {
                findDescendants(child.id, depth + 1);
            }
        }
    }

    findDescendants(folderId);

    return descendants
        .map(f => `--- FILE: ${f.name} ---\n${f.content}\n`)
        .join("\n");
}

async function getDescendantFiles(folderId: string, depth = 0): Promise<any[]> {
    if (depth > 5) return []; // Safety limit to prevent infinite recursion or deep-tree performance issues

    const { data: children, error } = await supabase
        .from("files")
        .select("id, name, type, content, parent_id")
        .eq("parent_id", folderId);

    if (error) throw error;

    let files: any[] = [];
    for (const item of children || []) {
        if (item.type === "file") {
            files.push(item);
        } else {
            const subFiles = await getDescendantFiles(item.id, depth + 1);
            files = [...files, ...subFiles];
        }
    }
    return files;
}

async function getWorkspaceContent(workspaceId: string, query: string): Promise<string> {
    if (!query) {
        // If no query, maybe just return a summary of top files?
        // For now, let's return the most recent files or just prompt for a query
        return "Workspace level intelligence requires a query for RAG.";
    }

    const results = await retrieveRelevantFiles(query, workspaceId);

    return results
        .map(f => `--- RELEVANT FILE: ${f.name} (Similarity: ${f.similarity.toFixed(2)}) ---\n${f.content}\n`)
        .join("\n");
}
