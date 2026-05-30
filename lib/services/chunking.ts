export interface ChunkOptions {
    maxSize?: number; // approx characters
    overlap?: number; // overlap in characters
}

/**
 * Splits text into smaller chunks for AI processing.
 * Simple character-based splitting with overlap.
 */
export function chunkText(text: string, options: ChunkOptions = {}): string[] {
    const { maxSize = 4000, overlap = 200 } = options;

    if (text.length <= maxSize) return [text];

    const chunks: string[] = [];
    let start = 0;

    while (start < text.length) {
        const end = Math.min(start + maxSize, text.length);
        chunks.push(text.slice(start, end));

        // Move start forward by (maxSize - overlap), but ensure we're making progress
        start += (maxSize - overlap);
        if (start >= text.length) break;

        // Safety check: if overlap is too large, we might get stuck
        if (start <= 0 && text.length > 0) {
            start = end; // Just jump to end if we're not moving
        }
    }

    return chunks;
}

/**
 * Truncates content to a maximum total length, prioritizing the end (often most relevant in code/writing)
 * or start depending on strategy.
 */
export function limitContextSize(content: string, maxTotalChars = 30000): string {
    if (content.length <= maxTotalChars) return content;

    return content.slice(0, maxTotalChars) + "\n\n[... content truncated for length ...]";
}
