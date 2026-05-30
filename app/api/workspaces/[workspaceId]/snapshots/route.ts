import { NextResponse } from "next/server";
import { withWorkspaceAuth } from "@/lib/auth";

export const POST = withWorkspaceAuth(async (request, { params, supabase }) => {
    const { workspaceId } = params;
    const { name } = await (request as any).json();

    if (!name) {
        return NextResponse.json({ error: "Snapshot name is required" }, { status: 400 });
    }

    try {
        // 1. Fetch current workspace state (all files)
        const { data: files, error: filesError } = await supabase
            .from("files")
            .select("*")
            .eq("workspace_id", workspaceId);

        if (filesError) throw filesError;

        // 2. Capture snapshot
        const { data: snapshot, error: snapshotError } = await supabase
            .from("snapshots")
            .insert({
                workspace_id: workspaceId,
                name: name,
                state: { files }
            })
            .select()
            .single();

        if (snapshotError) throw snapshotError;

        return NextResponse.json(snapshot);
    } catch (error: any) {
        console.error("Snapshot capture error:", error);
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
});

export const GET = withWorkspaceAuth(async (request, { params, supabase }) => {
    const { workspaceId } = params;

    try {
        const { data: snapshots, error } = await supabase
            .from("snapshots")
            .select("*")
            .eq("workspace_id", workspaceId)
            .order("created_at", { ascending: false });

        if (error) throw error;

        return NextResponse.json(snapshots);
    } catch (error: any) {
        console.error("Snapshot fetch error:", error);
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
});
