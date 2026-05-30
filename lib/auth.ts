import { NextResponse } from "next/server";
import { User, createClient, SupabaseClient } from "@supabase/supabase-js";
import { supabase } from "./supabase";

/** Extracts and verifies the Supabase session from the Authorization header. */
export async function getAuthUser(req: Request) {
    const token = req.headers.get("Authorization")?.replace("Bearer ", "");
    if (!token) {
        console.warn("[getAuthUser] No token provided in header");
        return null;
    }

    // Log masked token and URL for debugging
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
    console.log(`[getAuthUser] Verifying token for URL: ${url}`);
    console.log(`[getAuthUser] Token starts with: ${token.substring(0, 10)}... (length: ${token.length})`);

    const { data: { user }, error } = await supabase.auth.getUser(token);
    if (error) {
        console.error("[getAuthUser] Supabase getUser error:", error.message, error.status);
        return null;
    }
    if (!user) {
        console.warn("[getAuthUser] User not found for token");
        return null;
    }
    return user;
}

/** Verifies that a user has access to a specific workspace. */
export async function verifyWorkspaceAccess(scopedSupabase: SupabaseClient, userId: string, workspaceId: string) {
    const { data, error } = await scopedSupabase
        .from("workspaces")
        .select("id")
        .eq("id", workspaceId)
        .eq("user_id", userId)
        .single();

    return !error && data !== null;
}

export type AuthenticatedHandler = (
    req: Request,
    context: { params: any; user: User; supabase: SupabaseClient }
) => Promise<NextResponse>;

/** Higher-order handler for routes requiring workspace authentication. */
export function withWorkspaceAuth(handler: AuthenticatedHandler) {
    return async (req: Request, { params }: { params: Promise<any> }) => {
        try {
            const resolvedParams = await params;
            const { workspaceId } = resolvedParams;

            const user = await getAuthUser(req);
            const token = req.headers.get("Authorization")?.replace("Bearer ", "");
            if (!user || !token) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

            const scopedSupabase = createClient(
                process.env.NEXT_PUBLIC_SUPABASE_URL!,
                process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
                { global: { headers: { Authorization: `Bearer ${token}` } } }
            );

            if (workspaceId) {
                const hasAccess = await verifyWorkspaceAccess(scopedSupabase, user.id, workspaceId);
                if (!hasAccess) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
            }

            return handler(req, { params: resolvedParams, user, supabase: scopedSupabase });
        } catch (error) {
            console.error("[withWorkspaceAuth] Error:", error);
            return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
        }
    };
}
export type SimpleAuthenticatedHandler = (
    req: Request,
    context: { user: User; supabase: SupabaseClient }
) => Promise<NextResponse>;

/** Higher-order handler for routes requiring only user authentication. */
export function withAuth(handler: SimpleAuthenticatedHandler) {
    return async (req: Request, context: { params: any }) => {
        try {
            const user = await getAuthUser(req);
            const token = req.headers.get("Authorization")?.replace("Bearer ", "");
            if (!user || !token) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

            const scopedSupabase = createClient(
                process.env.NEXT_PUBLIC_SUPABASE_URL!,
                process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
                { global: { headers: { Authorization: `Bearer ${token}` } } }
            );

            return (handler as any)(req, { ...context, user, supabase: scopedSupabase });
        } catch (error) {
            console.error("[withAuth] Error:", error);
            return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
        }
    };
}
