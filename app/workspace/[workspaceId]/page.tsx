import TopBar from "@/components/layout/TopBar";
import WorkspaceClient from "@/components/workspace/WorkspaceClient";

interface WorkspacePageProps {
    params: Promise<{ workspaceId: string }>;
}

export default async function WorkspacePage({ params }: WorkspacePageProps) {
    const { workspaceId } = await params;

    return (
        <div className="flex flex-col h-screen overflow-hidden bg-background text-foreground relative">
            <TopBar />
            <div className="flex-1 pt-20">
                <WorkspaceClient workspaceId={workspaceId} />
            </div>
        </div>
    );
}
