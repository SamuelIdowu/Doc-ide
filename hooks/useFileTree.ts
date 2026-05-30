import { useMemo } from "react";
import { FileNode, TreeNode } from "@/types";

export function useFileTree(files: FileNode[]) {
    const tree = useMemo(() => {
        const nodeMap: Record<string, TreeNode> = {};
        const root: TreeNode[] = [];

        files.forEach((file) => {
            nodeMap[file.id] = { ...file, children: [] };
        });

        files.forEach((file) => {
            const node = nodeMap[file.id];
            if (file.parent_id && nodeMap[file.parent_id]) {
                nodeMap[file.parent_id].children.push(node);
            } else {
                root.push(node);
            }
        });

        // Sort: folders first, then alphabetical
        const sortNodes = (nodes: TreeNode[]) => {
            nodes.sort((a, b) => {
                if (a.type !== b.type) return b.type === "folder" ? -1 : 1;
                // Correction: folders should come first, so folder (-1) vs file (1)
                return a.name.localeCompare(b.name);
            });
            nodes.forEach((n) => sortNodes(n.children));
        };

        sortNodes(root);
        return root;
    }, [files]);

    return tree;
}
