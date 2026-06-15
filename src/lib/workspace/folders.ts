import type { Asset } from "./types";

export interface FolderNode {
  /** Last path segment, e.g. "Code Review". */
  name: string;
  /** Full slash path from the collection root, e.g. "Engineering/Code Review". */
  path: string;
  children: FolderNode[];
  /** Assets in this folder or any descendant. */
  count: number;
}

/**
 * Builds a nested folder tree from a set of assets' `folder` paths
 * (slash-delimited). Pass assets already scoped to a collection.
 */
export function buildFolderTree(assets: Asset[]): FolderNode[] {
  const root: FolderNode = { name: "", path: "", children: [], count: 0 };

  for (const a of assets) {
    if (!a.folder) continue;
    const parts = a.folder
      .split("/")
      .map((s) => s.trim())
      .filter(Boolean);
    let node = root;
    let path = "";
    for (const part of parts) {
      path = path ? `${path}/${part}` : part;
      let child = node.children.find((c) => c.name === part);
      if (!child) {
        child = { name: part, path, children: [], count: 0 };
        node.children.push(child);
      }
      node = child;
    }
  }

  const assignCounts = (node: FolderNode) => {
    if (node.path) {
      node.count = assets.filter(
        (a) => a.folder && (a.folder === node.path || a.folder.startsWith(node.path + "/")),
      ).length;
    }
    node.children.sort((a, b) => a.name.localeCompare(b.name));
    node.children.forEach(assignCounts);
  };
  assignCounts(root);

  return root.children;
}

/** Distinct folder paths present across a set of assets, sorted. */
export function listFolders(assets: Asset[]): string[] {
  const set = new Set<string>();
  for (const a of assets) {
    if (a.folder) set.add(a.folder);
  }
  return Array.from(set).sort((a, b) => a.localeCompare(b));
}
