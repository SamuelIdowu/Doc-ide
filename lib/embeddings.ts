import { genai } from "./ai";

/**
 * Generate an embedding vector for a given text using Gemini's embedding model.
 * Used for semantic search via pgvector in Supabase.
 */
export async function generateEmbedding(text: string): Promise<number[]> {
    if (!text.trim()) return [];

    try {
        const response = await genai.models.embedContent({
            model: "text-embedding-004", // Using a stable embedding model
            contents: [{ parts: [{ text }] }],
        });

        return response.embeddings?.[0]?.values ?? [];
    } catch (error) {
        console.error("Embedding generation failed:", error);
        throw new Error("Failed to generate embedding");
    }
}
