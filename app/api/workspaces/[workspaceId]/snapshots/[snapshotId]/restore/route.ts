import { NextResponse } from "next/server";
import { withWorkspaceAuth } from "@/lib/auth";
import { fileService } from "@/lib/services/fileService";

export const POST = withWorkspaceAuth(async (request, { params }) => {
    const { workspaceId, snapshotId } = params;

    try {
        await fileService.restoreSnapshot(workspaceId, snapshotId);
        return NextResponse.json({ success: true });
    } catch (error: any) {
        console.error("Snapshot restore error:", error);
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
});
