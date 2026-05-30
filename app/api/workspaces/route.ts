import { NextResponse } from "next/server";
import { z } from "zod";
import { withAuth } from "@/lib/auth";

const CreateWorkspaceSchema = z.object({
    name: z.string().min(1, "Workspace name is required").max(100),
    template: z.string().optional(),
});

export const GET = withAuth(async (req, { user, supabase }) => {
    try {
        const { data, error } = await supabase
            .from("workspaces")
            .select("*")
            .eq("user_id", user.id)
            .order("created_at", { ascending: false });

        if (error) throw error;

        return NextResponse.json({ data });
    } catch (error) {
        console.error("[GET /api/workspaces] Error:", error);
        return NextResponse.json({ error: "Failed to fetch workspaces" }, { status: 500 });
    }
});

export const POST = withAuth(async (req, { user, supabase }) => {
    try {
        const body = await req.json();
        const parsed = CreateWorkspaceSchema.safeParse(body);

        if (!parsed.success) {
            return NextResponse.json(
                { error: parsed.error.flatten().fieldErrors },
                { status: 400 }
            );
        }

        const { data: workspace, error: workspaceError } = await supabase
            .from("workspaces")
            .insert({ name: parsed.data.name, user_id: user.id })
            .select()
            .single();

        if (workspaceError) {
            console.error("[POST /api/workspaces] Workspace Insert Error:", workspaceError);
            throw workspaceError;
        }

        // Seed initial files based on template
        if (parsed.data.template && parsed.data.template !== "blank") {
            const initialFiles = [];
            if (parsed.data.template === "prd") {
                initialFiles.push({ name: "PRD.md", content: "# Product Requirement Document\n\n## Overview\n\n## Features\n" });
            } else if (parsed.data.template === "tech-spec") {
                initialFiles.push(
                    { name: "Architecture.md", content: "# Architecture Overview\n" },
                    { name: "API-Design.md", content: "# API Design\n" }
                );
            } else if (parsed.data.template === "research") {
                initialFiles.push({ name: "Research-Paper.md", content: "# Research Title\n\n## Abstract\n\n## Introduction\n" });
            }

            if (initialFiles.length > 0) {
                const { error: filesError } = await supabase.from("files").insert(
                    initialFiles.map(f => ({
                        ...f,
                        workspace_id: workspace.id,
                        type: "file"
                    }))
                );

                if (filesError) {
                    console.error("[POST /api/workspaces] Initial Files Insert Error:", filesError);
                    throw filesError;
                }
            }
        }

        return NextResponse.json({ data: workspace }, { status: 201 });
    } catch (error) {
        console.error("[POST /api/workspaces] Error:", error);
        return NextResponse.json({ error: "Failed to create workspace" }, { status: 500 });
    }
});
