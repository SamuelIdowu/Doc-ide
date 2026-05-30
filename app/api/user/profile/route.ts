import { NextResponse } from "next/server";
import { z } from "zod";
import { withAuth } from "@/lib/auth";

const UpdateProfileSchema = z.object({
    display_name: z.string().min(1).max(50).optional(),
    avatar_url: z.string().url().optional(),
});

export const GET = withAuth(async (req, { user, supabase }) => {
    try {
        const { data, error } = await supabase
            .from("profiles")
            .select("*")
            .eq("id", user.id)
            .single();

        if (error && error.code !== "PGRST116") throw error; // PGRST116 is "no rows returned"

        return NextResponse.json({ data: data || { id: user.id } });
    } catch (error) {
        console.error("[GET /api/user/profile] Error:", error);
        return NextResponse.json({ error: "Failed to fetch profile" }, { status: 500 });
    }
});

export const PATCH = withAuth(async (req, { user, supabase }) => {
    try {
        const body = await req.json();
        const parsed = UpdateProfileSchema.safeParse(body);

        if (!parsed.success) {
            return NextResponse.json(
                { error: parsed.error.flatten().fieldErrors },
                { status: 400 }
            );
        }

        const { data, error } = await supabase
            .from("profiles")
            .upsert({
                id: user.id,
                ...parsed.data,
                updated_at: new Date().toISOString(),
            })
            .select()
            .single();

        if (error) throw error;

        return NextResponse.json({ data });
    } catch (error) {
        console.error("[PATCH /api/user/profile] Error:", error);
        return NextResponse.json({ error: "Failed to update profile" }, { status: 500 });
    }
});
