import { NextResponse } from "next/server";
import { withWorkspaceAuth as withAuth } from "@/lib/auth";

export const GET = withAuth(async (req, { user, params, supabase }) => {
    try {
        const { workspaceId } = params;

        const { data, error } = await supabase
            .from("workspaces")
            .select("*")
            .eq("id", workspaceId)
            .eq("user_id", user.id)
            .single();

        if (error) throw error;
        if (!data) return NextResponse.json({ error: "Workspace not found" }, { status: 404 });

        return NextResponse.json({ data });
    } catch (error) {
        console.error(`[GET /api/workspaces/${(params as any).workspaceId}] Error:`, error);
        return NextResponse.json({ error: "Failed to fetch workspace details" }, { status: 500 });
    }
});

export const PATCH = withAuth(async (req, { user, params, supabase }) => {
    try {
        const { workspaceId } = params;
        const body = await req.json();

        const { data, error } = await supabase
            .from("workspaces")
            .update({ name: body.name })
            .eq("id", workspaceId)
            .eq("user_id", user.id)
            .select()
            .single();

        if (error) throw error;

        return NextResponse.json({ data });
    } catch (error) {
        console.error(`[PATCH /api/workspaces/${(params as any).workspaceId}] Error:`, error);
        return NextResponse.json({ error: "Failed to update workspace" }, { status: 500 });
    }
});

export const DELETE = withAuth(async (req, { user, params, supabase }) => {
    try {
        const { workspaceId } = params;

        const { error } = await supabase
            .from("workspaces")
            .delete()
            .eq("id", workspaceId)
            .eq("user_id", user.id);

        if (error) throw error;

        return NextResponse.json({ message: "Workspace deleted" });
    } catch (error) {
        console.error(`[DELETE /api/workspaces/${(params as any).workspaceId}] Error:`, error);
        return NextResponse.json({ error: "Failed to delete workspace" }, { status: 500 });
    }
});
