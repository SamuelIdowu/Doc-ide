import { NextResponse } from "next/server";
import { withWorkspaceAuth } from "@/lib/auth";

export const GET = withWorkspaceAuth(async (request, { params, supabase }) => {
    const { workspaceId } = params;
    const { searchParams } = new URL(request.url);
    const query = searchParams.get("q");

    if (!query) {
        return NextResponse.json({ results: [] });
    }

    try {
        // Full-Text Search using Postgres GIN index
        // .textSearch expects a query string. We use 'plain' type for natural language search.
        const { data, error } = await supabase
            .from("files")
            .select("id, name, content")
            .eq("workspace_id", workspaceId)
            .eq("type", "file")
            .textSearch("search_vector", query, {
                config: "english",
                type: "plain"
            });

        if (error) throw error;

        // Process results to find line numbers and snippets
        const results = data.map((file) => {
            const lines = (file.content || "").split("\n");
            const matches = lines
                .map((line: string, index: number) => {
                    if (line.toLowerCase().includes(query.toLowerCase())) {
                        return {
                            line: index + 1,
                            text: line.trim()
                        };
                    }
                    return null;
                })
                .filter(Boolean);

            return {
                id: file.id,
                name: file.name,
                matches: matches.slice(0, 10) // Limit matches per file
            };
        }).filter(file => file.matches.length > 0 || file.name.toLowerCase().includes(query.toLowerCase()));

        return NextResponse.json({ results });
    } catch (error: any) {
        console.error("Search error:", error);
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
});
