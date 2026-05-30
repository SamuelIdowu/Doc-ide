// Shared TypeScript interfaces across frontend and backend (system-architect: shared type contracts)

export interface Workspace {
    id: string;
    user_id: string;
    name: string;
    created_at: string;
}

export interface FileNode {
    id: string;
    workspace_id: string;
    parent_id: string | null;
    name: string;
    type: "file" | "folder";
    content: string | null;
    created_at: string;
    updated_at: string;
}

export interface TreeNode extends FileNode {
    children: TreeNode[];
}

export interface CreateFileParams {
    name: string;
    type: "file" | "folder";
    parentId?: string | null;
    content?: string;
}

export interface APIResponse<T> {
    data: T | null;
    error: string | null;
}

export interface AIMessage {
    role: "user" | "model";
    content: string;
}

export interface AIRequest {
    prompt: string;
    context?: string;
}

export interface AIResponse {
    result: string;
}
