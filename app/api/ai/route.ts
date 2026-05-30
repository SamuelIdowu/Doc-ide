import { NextResponse } from "next/server";
import { z } from "zod";
import { genai, DEFAULT_MODEL } from "@/lib/ai";
import { withAuth } from "@/lib/auth";

const RequestSchema = z.object({
    prompt: z.string().min(1, "Prompt is required").max(4000),
    context: z.string().optional(),
});

export const POST = withAuth(async (req, { user }) => {
    try {
        const body = await req.json();
        const parsed = RequestSchema.safeParse(body);

        if (!parsed.success) {
            return NextResponse.json(
                { error: parsed.error.flatten().fieldErrors },
                { status: 400 }
            );
        }

        const { prompt, context } = parsed.data;
        const fullPrompt = context
            ? `Context:\n${context}\n\nUser question:\n${prompt}`
            : prompt;

        const response = await genai.models.generateContent({
            model: DEFAULT_MODEL,
            contents: fullPrompt,
        });

        const result = response.text ?? "No response generated.";

        return NextResponse.json({ result });
    } catch (error) {
        console.error("[/api/ai] Error:", error);
        return NextResponse.json({ error: "Internal server error" }, { status: 500 });
    }
});
