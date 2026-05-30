import { GoogleGenAI } from "@google/genai";

export const DEFAULT_MODEL = "gemini-2.0-flash";

let _genai: GoogleGenAI | null = null;

/** Lazy singleton — instantiated on first use to avoid build-time env var errors */
export function getGenAI(): GoogleGenAI {
    if (_genai) return _genai;

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
        throw new Error("Missing GEMINI_API_KEY in .env.local");
    }

    _genai = new GoogleGenAI({ apiKey });
    return _genai;
}

/** Convenience re-export — proxied to lazy getter */
export const genai = new Proxy({} as GoogleGenAI, {
    get(_, prop) {
        return (getGenAI() as unknown as Record<string | symbol, unknown>)[prop];
    },
});
