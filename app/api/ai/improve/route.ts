import { NextRequest, NextResponse } from "next/server";
export const runtime = "edge";
import { z } from "zod";
import { genai, DEFAULT_MODEL } from "@/lib/ai";
import { withWorkspaceAuth } from "@/lib/auth";
import { getAIScopeContent } from "@/lib/services/ai-service";

const improveSchema = z.object({
    text: z.string().min(1),
    instruction: z.string().optional(),
    workspaceId: z.string().uuid(),
    fileId: z.string().uuid(),
});

export const POST = withWorkspaceAuth(async (req: Request, { params, user }) => {
    try {
        const body = await req.json();
        const result = improveSchema.safeParse(body);

        if (!result.success) {
            return NextResponse.json({ error: "Invalid request body", details: result.error.format() }, { status: 400 });
        }

        const { text, instruction, workspaceId, fileId } = result.data;

        // Security check: verify workspace access since this route is not under [workspaceId]
        const { verifyWorkspaceAccess } = await import("@/lib/auth");
        const hasAccess = await verifyWorkspaceAccess(user.id, workspaceId);
        if (!hasAccess) {
            return NextResponse.json({ error: "Forbidden: You do not have access to this workspace" }, { status: 403 });
        }

        // For "Improve", we usually want the file context
        const context = await getAIScopeContent({ id: fileId, type: "file", workspaceId });

        const prompt = `
Task: Improve the following text.
${instruction ? `Instruction: ${instruction}` : "Instruction: Polish the text for clarity, grammar, and style."}

Text to improve:
"""
${text}
"""

${context ? `Additional Context:\n${context}` : ""}

Strict Requirement: Return ONLY the improved text. Do not include any explanations, markers, or surrounding text.
`;

        const chatResponse = await genai.models.generateContent({
            model: DEFAULT_MODEL,
            contents: [{ role: "user", parts: [{ text: prompt }] }],
        });

        const improvedText = chatResponse.text?.trim() ?? "";

        if (!improvedText) {
            return NextResponse.json({ error: "AI returned no content" }, { status: 500 });
        }

        return NextResponse.json({ improvedText });
    } catch (error) {
        console.error("AI Improve Error:", error);
        return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
    }
});
