import { NextResponse } from "next/server";
import { z } from "zod";
import { withWorkspaceAuth } from "@/lib/auth";
import { fileService } from "@/lib/services/fileService";

const CreateFileSchema = z.object({
    name: z.string().min(1, "Name is required").max(255),
    type: z.enum(["file", "folder"]),
    parentId: z.string().uuid().optional().nullable(),
    content: z.string().optional().default(""),
});

export const GET = withWorkspaceAuth(async (req, { params }) => {
    const data = await fileService.getFiles(params.workspaceId);
    return NextResponse.json({ data });
});

export const POST = withWorkspaceAuth(async (req, { params }) => {
    const body = await req.json();
    const parsed = CreateFileSchema.safeParse(body);

    if (!parsed.success) {
        return NextResponse.json(
            { error: parsed.error.flatten().fieldErrors },
            { status: 400 }
        );
    }

    const data = await fileService.createFile(params.workspaceId, parsed.data);
    return NextResponse.json({ data }, { status: 201 });
});
