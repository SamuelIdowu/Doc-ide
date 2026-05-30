"use client";

import { useQuery } from "@tanstack/react-query";
import { useParams } from "next/navigation";
import { remark } from "remark";
import html from "remark-html";
import { useState, useEffect } from "react";
import { supabase } from "@/lib/supabase";

export default function MarkdownPreview({ fileId }: { fileId: string }) {
    const { workspaceId } = useParams() as { workspaceId: string };
    const [htmlContent, setHtmlContent] = useState("");

    // Fetch file content
    const { data: fileData, isLoading } = useQuery({
        queryKey: ["file-content", fileId],
        queryFn: async () => {
            const { data: { session } } = await supabase.auth.getSession();
            const res = await fetch(`/api/workspaces/${workspaceId}/files/${fileId}`, {
                headers: {
                    ...(session?.access_token ? { "Authorization": `Bearer ${session.access_token}` } : {})
                }
            });
            if (!res.ok) throw new Error("Failed to fetch file content");
            return res.json();
        },
    });

    const content = fileData?.data?.content || "";

    useEffect(() => {
        const processMarkdown = async () => {
            const processedContent = await remark()
                .use(html)
                .process(content);
            setHtmlContent(processedContent.toString());
        };

        if (content) {
            processMarkdown();
        } else {
            setHtmlContent("");
        }
    }, [content]);

    if (isLoading) {
        return <div className="p-8 text-muted-foreground italic text-sm">Rendering preview...</div>;
    }

    return (
        <div
            className="prose dark:prose-invert prose-sm max-w-none p-8 h-full overflow-y-auto selection:bg-primary/30"
            dangerouslySetInnerHTML={{ __html: htmlContent }}
        />
    );
}
