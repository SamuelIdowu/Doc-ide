import { supabase } from "./supabase";
import { generateEmbedding } from "./embeddings";

/**
 * Retrieve documents semantically similar to a query string.
 * Requires pgvector enabled and a `match_files` RPC function in Supabase.
 */
export async function retrieveRelevantFiles(
    query: string,
    workspaceId: string,
    topK = 5
): Promise<{ id: string; name: string; content: string; similarity: number }[]> {
    const embedding = await generateEmbedding(query);

    const { data, error } = await supabase.rpc("match_files", {
        query_embedding: embedding,
        workspace_id: workspaceId,
        match_count: topK,
    });

    if (error) throw new Error(`Retrieval failed: ${error.message}`);

    return data ?? [];
}
