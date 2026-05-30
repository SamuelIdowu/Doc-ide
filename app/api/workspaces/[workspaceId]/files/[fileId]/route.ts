import { NextResponse } from "next/server";
import { z } from "zod";
import { withWorkspaceAuth } from "@/lib/auth";
import { fileService } from "@/lib/services/fileService";

const UpdateFileSchema = z.object({
    name: z.string().min(1).max(255).optional(),
    content: z.string().optional(),
    parentId: z.string().uuid().optional().nullable(),
});

export const GET = withWorkspaceAuth(async (req, { params }) => {
    const data = await fileService.getFile(params.workspaceId, params.fileId);
    return NextResponse.json({ data });
});

export const PATCH = withWorkspaceAuth(async (req, { params }) => {
    const body = await req.json();
    const parsed = UpdateFileSchema.safeParse(body);

    if (!parsed.success) {
        return NextResponse.json(
            { error: parsed.error.flatten().fieldErrors },
            { status: 400 }
        );
    }

    const data = await fileService.updateFile(params.workspaceId, params.fileId, parsed.data);
    return NextResponse.json({ data });
});

export const DELETE = withWorkspaceAuth(async (req, { params }) => {
    await fileService.deleteFile(params.workspaceId, params.fileId);
    return NextResponse.json({ success: true });
});
