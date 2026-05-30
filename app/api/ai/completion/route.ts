import { NextRequest, NextResponse } from "next/server";
export const runtime = "edge";
import { z } from "zod";
import { genai, DEFAULT_MODEL } from "@/lib/ai";
import { withWorkspaceAuth } from "@/lib/auth";
import { getAIScopeContent } from "@/lib/services/ai-service";

const completionSchema = z.object({
    prompt: z.string().min(1),
    workspaceId: z.string().uuid(),
    scope: z.enum(["selection", "file", "folder", "workspace"]),
    id: z.string(), // fileId or folderId
    selection: z.string().optional(),
});

export const POST = withWorkspaceAuth(async (req: Request, { params, user }) => {
    try {
        const body = await req.json();
        const result = completionSchema.safeParse(body);

        if (!result.success) {
            return NextResponse.json({ error: "Invalid request body", details: result.error.format() }, { status: 400 });
        }

        const { prompt, workspaceId, scope, id, selection } = result.data;

        // Security check: verify workspace access since this route is not under [workspaceId]
        const { verifyWorkspaceAccess } = await import("@/lib/auth");
        const hasAccess = await verifyWorkspaceAccess(user.id, workspaceId);
        if (!hasAccess) {
            return NextResponse.json({ error: "Forbidden: You do not have access to this workspace" }, { status: 403 });
        }

        const context = await getAIScopeContent({ id, type: scope, selection, workspaceId });

        const fullPrompt = context
            ? `Context:\n${context}\n\nUser Message: ${prompt}`
            : prompt;

        const chatResponse = await genai.models.generateContent({
            model: DEFAULT_MODEL,
            contents: [{ role: "user", parts: [{ text: fullPrompt }] }],
        });

        const text = chatResponse.text;

        if (!text) {
            return NextResponse.json({ error: "AI returned no content" }, { status: 500 });
        }

        return NextResponse.json({ text });
    } catch (error) {
        console.error("AI Completion Error:", error);
        return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
    }
});
