"use client";

import { useMemo, useState } from "react";
import {
  useAssets,
  useCollections,
  useCreateCollection,
  useDeleteCollection,
  useUpdateCollection,
} from "@/lib/workspace/hooks";
import { ASSET_TYPES, ASSET_TYPE_META, type AssetType } from "@/lib/workspace/types";
import { buildFolderTree, type FolderNode } from "@/lib/workspace/folders";
import type { Asset, Collection } from "@/lib/workspace/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  Sparkles,
  Bot,
  FileText,
  Scale,
  BookOpen,
  Settings2,
  Code2,
  Plus,
  Hash,
  Folder,
  FolderOpen,
  ChevronRight,
  Layers,
  MoreHorizontal,
  Pencil,
  Palette,
  Trash2,
} from "lucide-react";

const ICONS: Record<string, React.ComponentType<React.SVGProps<SVGSVGElement>>> = {
  Sparkles,
  Bot,
  FileText,
  Scale,
  BookOpen,
  Settings2,
  Code2,
};

const SWATCHES = [
  "#5e6ad2",
  "#8b7cf6",
  "#38bdf8",
  "#34d399",
  "#f5a623",
  "#f87171",
  "#f472b6",
  "#818cf8",
  "#8a8f98",
];

export type SidebarFilter =
  | { kind: "all" }
  | { kind: "type"; type: AssetType }
  | { kind: "collection"; id: string }
  | { kind: "folder"; collectionId: string; path: string }
  | { kind: "tag"; tag: string };

interface Props {
  filter: SidebarFilter;
  onFilter: (f: SidebarFilter) => void;
}

export function Sidebar({ filter, onFilter }: Props) {
  const { data: assets = [] } = useAssets();
  const { data: collections = [] } = useCollections();
  const createCollection = useCreateCollection();
  const [newCol, setNewCol] = useState("");
  const [showNewCol, setShowNewCol] = useState(false);

  const allTags = useMemo(
    () => Array.from(new Set(assets.flatMap((a) => a.tags))).sort(),
    [assets],
  );

  const countByType = (t: AssetType) => assets.filter((a) => a.type === t).length;
  const countByTag = (t: string) => assets.filter((a) => a.tags.includes(t)).length;

  const isActive = (f: SidebarFilter) => JSON.stringify(f) === JSON.stringify(filter);

  return (
    <div className="flex h-full w-60 shrink-0 flex-col border-r border-hairline bg-sidebar text-sidebar-foreground">
      <div className="flex-1 overflow-y-auto px-2 py-3">
        <SectionLabel>Library</SectionLabel>
        <NavItem
          active={isActive({ kind: "all" })}
          onClick={() => onFilter({ kind: "all" })}
          icon={<Layers className="size-3.5" />}
          label="All assets"
          count={assets.length}
        />

        <SectionLabel className="mt-4">Types</SectionLabel>
        {ASSET_TYPES.map((t) => {
          const meta = ASSET_TYPE_META[t];
          const Icon = ICONS[meta.icon];
          return (
            <NavItem
              key={t}
              active={isActive({ kind: "type", type: t })}
              onClick={() => onFilter({ kind: "type", type: t })}
              icon={<Icon className="size-3.5" style={{ color: meta.color }} />}
              label={meta.label}
              count={countByType(t)}
            />
          );
        })}

        <SectionLabel
          className="mt-4"
          action={
            <button
              onClick={() => setShowNewCol((s) => !s)}
              className="text-ink-subtle hover:text-foreground"
              aria-label="New collection"
            >
              <Plus className="size-3" />
            </button>
          }
        >
          Collections
        </SectionLabel>
        {showNewCol && (
          <div className="mb-1 px-1">
            <Input
              autoFocus
              value={newCol}
              onChange={(e) => setNewCol(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && newCol.trim()) {
                  createCollection.mutate(newCol.trim());
                  setNewCol("");
                  setShowNewCol(false);
                }
                if (e.key === "Escape") {
                  setShowNewCol(false);
                  setNewCol("");
                }
              }}
              placeholder="Collection name"
              className="h-7 text-xs"
            />
          </div>
        )}
        {collections.map((c) => (
          <CollectionRow
            key={c.id}
            collection={c}
            assets={assets}
            filter={filter}
            onFilter={onFilter}
            isActive={isActive}
          />
        ))}
        {collections.length === 0 && !showNewCol && (
          <p className="px-2 py-1 text-xs text-ink-tertiary">No collections yet.</p>
        )}

        {allTags.length > 0 && (
          <>
            <SectionLabel className="mt-4">Tags</SectionLabel>
            {allTags.map((t) => (
              <NavItem
                key={t}
                active={isActive({ kind: "tag", tag: t })}
                onClick={() => onFilter({ kind: "tag", tag: t })}
                icon={<Hash className="size-3.5" />}
                label={t}
                count={countByTag(t)}
              />
            ))}
          </>
        )}
      </div>
    </div>
  );
}

function CollectionRow({
  collection,
  assets,
  filter,
  onFilter,
  isActive,
}: {
  collection: Collection;
  assets: Asset[];
  filter: SidebarFilter;
  onFilter: (f: SidebarFilter) => void;
  isActive: (f: SidebarFilter) => boolean;
}) {
  const updateCollection = useUpdateCollection();
  const deleteCollection = useDeleteCollection();
  const [open, setOpen] = useState(false);
  const [renaming, setRenaming] = useState(false);
  const [name, setName] = useState(collection.name);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const colAssets = useMemo(
    () => (assets ?? []).filter((a) => a.collectionId === collection.id),
    [assets, collection.id],
  );
  const tree = useMemo(() => buildFolderTree(colAssets), [colAssets]);
  const active = isActive({ kind: "collection", id: collection.id });
  const dot = collection.color ?? "var(--ink-tertiary)";

  const commitRename = () => {
    const trimmed = name.trim();
    if (trimmed && trimmed !== collection.name) {
      updateCollection.mutate({ ...collection, name: trimmed });
    } else {
      setName(collection.name);
    }
    setRenaming(false);
  };

  return (
    <div className="group/col">
      <div
        className={`flex w-full items-center gap-1.5 rounded-md px-1.5 py-1.5 text-sm transition-colors ${
          active
            ? "bg-sidebar-accent text-sidebar-accent-foreground"
            : "text-ink-muted hover:bg-sidebar-accent/60 hover:text-foreground"
        }`}
      >
        <button
          onClick={() => setOpen((s) => !s)}
          className="shrink-0 text-ink-tertiary hover:text-foreground"
          aria-label={open ? "Collapse" : "Expand"}
        >
          <ChevronRight className={`size-3 transition-transform ${open ? "rotate-90" : ""}`} />
        </button>

        {renaming ? (
          <Input
            autoFocus
            value={name}
            onChange={(e) => setName(e.target.value)}
            onBlur={commitRename}
            onKeyDown={(e) => {
              if (e.key === "Enter") commitRename();
              if (e.key === "Escape") {
                setName(collection.name);
                setRenaming(false);
              }
            }}
            className="h-6 px-1 text-xs"
          />
        ) : (
          <button
            onClick={() => onFilter({ kind: "collection", id: collection.id })}
            className="flex min-w-0 flex-1 items-center gap-2 text-left"
          >
            <span className="size-2 shrink-0 rounded-full" style={{ background: dot }} />
            <span className="flex-1 truncate">{collection.name}</span>
            <span className="font-mono text-[10px] text-ink-tertiary">{colAssets.length}</span>
          </button>
        )}

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button
              className="shrink-0 rounded p-0.5 text-ink-tertiary opacity-0 hover:bg-sidebar-accent hover:text-foreground group-hover/col:opacity-100"
              aria-label="Collection actions"
            >
              <MoreHorizontal className="size-3.5" />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-44">
            <DropdownMenuItem onClick={() => setRenaming(true)}>
              <Pencil className="mr-2 size-3.5" />
              Rename
            </DropdownMenuItem>
            <Popover>
              <PopoverTrigger asChild>
                <DropdownMenuItem onSelect={(e) => e.preventDefault()}>
                  <Palette className="mr-2 size-3.5" />
                  Change color
                </DropdownMenuItem>
              </PopoverTrigger>
              <PopoverContent side="right" align="start" className="w-auto p-2">
                <div className="grid grid-cols-5 gap-1.5">
                  {SWATCHES.map((s) => (
                    <button
                      key={s}
                      onClick={() => updateCollection.mutate({ ...collection, color: s })}
                      className="size-5 rounded-full ring-offset-2 ring-offset-popover hover:ring-1 hover:ring-ring"
                      style={{ background: s }}
                      aria-label={`Set color ${s}`}
                    />
                  ))}
                </div>
              </PopoverContent>
            </Popover>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              className="text-destructive focus:text-destructive"
              onClick={() => setConfirmDelete(true)}
            >
              <Trash2 className="mr-2 size-3.5" />
              Delete
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      {open && tree.length > 0 && (
        <div className="ml-3 border-l border-hairline pl-1">
          {tree.map((node) => (
            <FolderTreeNode
              key={node.path}
              node={node}
              collectionId={collection.id}
              filter={filter}
              onFilter={onFilter}
              depth={0}
            />
          ))}
        </div>
      )}

      <AlertDialog open={confirmDelete} onOpenChange={setConfirmDelete}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete “{collection.name}”?</AlertDialogTitle>
            <AlertDialogDescription>
              The collection will be removed. Its assets stay — they just lose this collection.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => deleteCollection.mutate(collection.id)}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

function FolderTreeNode({
  node,
  collectionId,
  filter,
  onFilter,
  depth,
}: {
  node: FolderNode;
  collectionId: string;
  filter: SidebarFilter;
  onFilter: (f: SidebarFilter) => void;
  depth: number;
}) {
  const [open, setOpen] = useState(depth < 1);
  const active =
    filter.kind === "folder" && filter.collectionId === collectionId && filter.path === node.path;
  const hasChildren = node.children.length > 0;

  return (
    <div>
      <div
        className={`flex items-center gap-1 rounded-md px-1.5 py-1 text-[13px] transition-colors ${
          active
            ? "bg-sidebar-accent text-sidebar-accent-foreground"
            : "text-ink-muted hover:bg-sidebar-accent/60 hover:text-foreground"
        }`}
      >
        {hasChildren ? (
          <button
            onClick={() => setOpen((s) => !s)}
            className="shrink-0 text-ink-tertiary hover:text-foreground"
            aria-label={open ? "Collapse" : "Expand"}
          >
            <ChevronRight className={`size-3 transition-transform ${open ? "rotate-90" : ""}`} />
          </button>
        ) : (
          <span className="w-3 shrink-0" />
        )}
        <button
          onClick={() => onFilter({ kind: "folder", collectionId, path: node.path })}
          className="flex min-w-0 flex-1 items-center gap-1.5 text-left"
        >
          {open && hasChildren ? (
            <FolderOpen className="size-3.5 shrink-0 text-ink-subtle" />
          ) : (
            <Folder className="size-3.5 shrink-0 text-ink-subtle" />
          )}
          <span className="flex-1 truncate">{node.name}</span>
          <span className="font-mono text-[10px] text-ink-tertiary">{node.count}</span>
        </button>
      </div>
      {open && hasChildren && (
        <div className="ml-3 border-l border-hairline pl-1">
          {node.children.map((child) => (
            <FolderTreeNode
              key={child.path}
              node={child}
              collectionId={collectionId}
              filter={filter}
              onFilter={onFilter}
              depth={depth + 1}
            />
          ))}
        </div>
      )}
    </div>
  );
}

function SectionLabel({
  children,
  className = "",
  action,
}: {
  children: React.ReactNode;
  className?: string;
  action?: React.ReactNode;
}) {
  return (
    <div
      className={`flex items-center justify-between px-2 py-1 font-mono text-[10px] uppercase tracking-widest text-ink-subtle ${className}`}
    >
      <span>{children}</span>
      {action}
    </div>
  );
}

function NavItem({
  active,
  onClick,
  icon,
  label,
  count,
}: {
  active: boolean;
  onClick: () => void;
  icon: React.ReactNode;
  label: string;
  count?: number;
}) {
  return (
    <button
      onClick={onClick}
      className={`flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left text-sm transition-colors ${
        active
          ? "bg-sidebar-accent text-sidebar-accent-foreground font-medium"
          : "text-ink-muted hover:bg-sidebar-accent/60 hover:text-foreground"
      }`}
    >
      {icon}
      <span className="flex-1 truncate">{label}</span>
      {count !== undefined && (
        <span className="font-mono text-[10px] text-ink-tertiary">{count}</span>
      )}
    </button>
  );
}
