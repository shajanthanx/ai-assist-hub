"use client";

import { useMemo, useState } from "react";
import { toast } from "sonner";
import {
  useAssets,
  useCollections,
  useCreateAsset,
  useDeleteAsset,
  useDuplicateAsset,
  useSaveAsset,
} from "@/lib/workspace/hooks";
import { ASSET_TYPES, ASSET_TYPE_META, type Asset, type AssetType } from "@/lib/workspace/types";
import { listFolders } from "@/lib/workspace/folders";
import type { SidebarFilter } from "./Sidebar";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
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
import { Input } from "@/components/ui/input";
import {
  Plus,
  MoreHorizontal,
  Copy,
  Trash2,
  Search as SearchIcon,
  ArrowUpDown,
  Pencil,
  FolderInput,
  FolderTree,
} from "lucide-react";

type SortKey = "updated" | "created" | "title" | "type";

interface Props {
  filter: SidebarFilter;
  selectedId: string | null;
  onSelect: (id: string) => void;
  onCreate: (type: AssetType) => void;
}

function relativeTime(ts: number) {
  const diff = Date.now() - ts;
  const m = Math.floor(diff / 60000);
  if (m < 1) return "just now";
  if (m < 60) return `${m}m ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h ago`;
  const d = Math.floor(h / 24);
  if (d < 30) return `${d}d ago`;
  return new Date(ts).toLocaleDateString();
}

export function AssetList({ filter, selectedId, onSelect, onCreate }: Props) {
  const { data: assets = [] } = useAssets();
  const { data: collections = [] } = useCollections();
  const duplicate = useDuplicateAsset();
  const del = useDeleteAsset();
  const save = useSaveAsset();
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState<SortKey>("updated");

  const filtered = useMemo(() => {
    let out = assets;
    if (filter.kind === "type") out = out.filter((a) => a.type === filter.type);
    else if (filter.kind === "collection") out = out.filter((a) => a.collectionId === filter.id);
    else if (filter.kind === "folder")
      out = out.filter(
        (a) =>
          a.collectionId === filter.collectionId &&
          !!a.folder &&
          (a.folder === filter.path || a.folder.startsWith(filter.path + "/")),
      );
    else if (filter.kind === "tag") out = out.filter((a) => a.tags.includes(filter.tag));

    if (query.trim()) {
      const q = query.toLowerCase();
      out = out.filter(
        (a) =>
          a.title.toLowerCase().includes(q) ||
          a.content.toLowerCase().includes(q) ||
          a.tags.some((t) => t.toLowerCase().includes(q)),
      );
    }

    const sorted = [...out];
    sorted.sort((a, b) => {
      switch (sort) {
        case "created":
          return b.createdAt - a.createdAt;
        case "title":
          return a.title.localeCompare(b.title);
        case "type":
          return a.type.localeCompare(b.type) || b.updatedAt - a.updatedAt;
        default:
          return b.updatedAt - a.updatedAt;
      }
    });
    return sorted;
  }, [assets, filter, query, sort]);

  const title =
    filter.kind === "all"
      ? "All assets"
      : filter.kind === "type"
        ? ASSET_TYPE_META[filter.type].label + "s"
        : filter.kind === "collection"
          ? (collections.find((c) => c.id === filter.id)?.name ?? "Collection")
          : filter.kind === "folder"
            ? filter.path.split("/").pop()
            : `#${filter.tag}`;

  const createCollectionId = filter.kind === "collection" ? filter.id : undefined;

  return (
    <div className="flex h-full w-80 shrink-0 flex-col border-r border-hairline bg-background">
      <div className="border-b border-hairline px-4 pt-4 pb-3">
        <div className="flex items-center justify-between gap-2">
          <h2 className="min-w-0 truncate text-sm font-semibold">{title}</h2>
          <div className="flex items-center gap-1">
            <SortMenu sort={sort} onSort={setSort} />
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button size="sm" className="h-7 px-2">
                  <Plus className="size-3.5" />
                  <span className="ml-1 text-xs">New</span>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuLabel className="text-xs">Create asset</DropdownMenuLabel>
                <DropdownMenuSeparator />
                {ASSET_TYPES.map((t) => {
                  const meta = ASSET_TYPE_META[t];
                  return (
                    <DropdownMenuItem key={t} onClick={() => onCreate(t)}>
                      <span
                        className="mr-2 inline-block size-2 rounded-full"
                        style={{ background: meta.color }}
                      />
                      {meta.label}
                    </DropdownMenuItem>
                  );
                })}
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
        <div className="relative mt-3">
          <SearchIcon className="absolute left-2 top-1/2 size-3.5 -translate-y-1/2 text-ink-subtle" />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter"
            className="h-7 pl-7 text-xs"
          />
        </div>
        <div className="mt-2 font-mono text-[10px] uppercase tracking-widest text-ink-subtle">
          {filtered.length} {filtered.length === 1 ? "asset" : "assets"}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto">
        {filtered.length === 0 ? (
          <div className="flex flex-col items-center gap-3 p-8 text-center">
            <FolderTree className="size-6 text-ink-tertiary" />
            <p className="text-sm text-ink-subtle">No assets here yet.</p>
            {createCollectionId !== undefined || filter.kind === "all" || filter.kind === "type" ? (
              <Button
                size="sm"
                variant="secondary"
                onClick={() => onCreate(filter.kind === "type" ? filter.type : "prompt")}
              >
                <Plus className="size-3.5" />
                <span className="ml-1">New asset</span>
              </Button>
            ) : null}
          </div>
        ) : (
          filtered.map((a) => (
            <AssetRow
              key={a.id}
              asset={a}
              active={a.id === selectedId}
              collections={collections}
              allAssets={assets}
              onSelect={onSelect}
              onDuplicate={async () => {
                const copy = await duplicate.mutateAsync(a);
                onSelect(copy.id);
                toast.success("Asset duplicated");
              }}
              onDelete={() => {
                del.mutate(a.id);
                toast.success("Asset deleted");
              }}
              onRename={(title) => save.mutate({ ...a, title, updatedAt: Date.now() })}
              onMoveCollection={(collectionId) =>
                save.mutate({ ...a, collectionId, updatedAt: Date.now() })
              }
              onMoveFolder={(folder) => save.mutate({ ...a, folder, updatedAt: Date.now() })}
            />
          ))
        )}
      </div>
    </div>
  );
}

function SortMenu({ sort, onSort }: { sort: SortKey; onSort: (s: SortKey) => void }) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button size="icon" variant="ghost" className="size-7 text-ink-subtle" aria-label="Sort">
          <ArrowUpDown className="size-3.5" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuLabel className="text-xs">Sort by</DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuRadioGroup value={sort} onValueChange={(v) => onSort(v as SortKey)}>
          <DropdownMenuRadioItem value="updated">Recently updated</DropdownMenuRadioItem>
          <DropdownMenuRadioItem value="created">Recently created</DropdownMenuRadioItem>
          <DropdownMenuRadioItem value="title">Title A–Z</DropdownMenuRadioItem>
          <DropdownMenuRadioItem value="type">Type</DropdownMenuRadioItem>
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

function AssetRow({
  asset,
  active,
  collections,
  allAssets,
  onSelect,
  onDuplicate,
  onDelete,
  onRename,
  onMoveCollection,
  onMoveFolder,
}: {
  asset: Asset;
  active: boolean;
  collections: { id: string; name: string }[];
  allAssets: Asset[];
  onSelect: (id: string) => void;
  onDuplicate: () => void;
  onDelete: () => void;
  onRename: (title: string) => void;
  onMoveCollection: (collectionId: string | null) => void;
  onMoveFolder: (folder: string | null) => void;
}) {
  const meta = ASSET_TYPE_META[asset.type];
  const [renaming, setRenaming] = useState(false);
  const [name, setName] = useState(asset.title);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const folders = useMemo(
    () => listFolders(allAssets.filter((a) => a.collectionId === asset.collectionId)),
    [allAssets, asset.collectionId],
  );

  const preview = asset.content
    .replace(/[#*`>_-]+/g, "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 90);

  const commitRename = () => {
    const trimmed = name.trim();
    if (trimmed && trimmed !== asset.title) onRename(trimmed);
    else setName(asset.title);
    setRenaming(false);
  };

  const copyContent = async () => {
    await navigator.clipboard.writeText(asset.content);
    toast.success("Content copied");
  };

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={() => onSelect(asset.id)}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onSelect(asset.id);
        }
      }}
      className={`group relative block w-full cursor-pointer border-b border-hairline/60 px-4 py-3 text-left transition-colors ${
        active ? "bg-accent" : "hover:bg-accent/40"
      }`}
    >
      <div
        className="absolute left-0 top-0 h-full w-0.5"
        style={{ background: active ? meta.color : "transparent" }}
      />
      <div className="flex items-center gap-2">
        <span className="size-1.5 shrink-0 rounded-full" style={{ background: meta.color }} />
        <span className="font-mono text-[10px] uppercase tracking-widest text-ink-subtle">
          {meta.label}
        </span>
        <span className="ml-auto font-mono text-[10px] text-ink-tertiary">
          {relativeTime(asset.updatedAt)}
        </span>
      </div>

      {renaming ? (
        <Input
          autoFocus
          value={name}
          onClick={(e) => e.stopPropagation()}
          onChange={(e) => setName(e.target.value)}
          onBlur={commitRename}
          onKeyDown={(e) => {
            e.stopPropagation();
            if (e.key === "Enter") commitRename();
            if (e.key === "Escape") {
              setName(asset.title);
              setRenaming(false);
            }
          }}
          className="mt-1 h-7 text-sm"
        />
      ) : (
        <div className="mt-1 line-clamp-1 text-sm font-medium">{asset.title || "Untitled"}</div>
      )}

      {preview && !renaming && (
        <div className="mt-0.5 line-clamp-2 text-xs text-ink-subtle">{preview}</div>
      )}

      {asset.folder && (
        <div className="mt-1 flex items-center gap-1 font-mono text-[10px] text-ink-tertiary">
          <FolderTree className="size-3" />
          <span className="truncate">{asset.folder}</span>
        </div>
      )}

      {asset.tags.length > 0 && (
        <div className="mt-1.5 flex flex-wrap gap-1">
          {asset.tags.slice(0, 4).map((t) => (
            <span key={t} className="font-mono text-[10px] text-ink-subtle">
              #{t}
            </span>
          ))}
        </div>
      )}

      <div className="absolute right-2 top-2 opacity-0 group-hover:opacity-100">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button
              onClick={(e) => e.stopPropagation()}
              className="rounded p-1 text-ink-subtle hover:bg-surface-2 hover:text-foreground"
              aria-label="Asset actions"
            >
              <MoreHorizontal className="size-3.5" />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-48" onClick={(e) => e.stopPropagation()}>
            <DropdownMenuItem onClick={() => setRenaming(true)}>
              <Pencil className="mr-2 size-3.5" />
              Rename
            </DropdownMenuItem>
            <DropdownMenuItem onClick={copyContent}>
              <Copy className="mr-2 size-3.5" />
              Copy content
            </DropdownMenuItem>
            <DropdownMenuItem onClick={onDuplicate}>
              <Copy className="mr-2 size-3.5" />
              Duplicate
            </DropdownMenuItem>

            <DropdownMenuSub>
              <DropdownMenuSubTrigger>
                <FolderInput className="mr-2 size-3.5" />
                Move to collection
              </DropdownMenuSubTrigger>
              <DropdownMenuSubContent>
                <DropdownMenuItem onClick={() => onMoveCollection(null)}>None</DropdownMenuItem>
                {collections.map((c) => (
                  <DropdownMenuItem key={c.id} onClick={() => onMoveCollection(c.id)}>
                    {c.name}
                  </DropdownMenuItem>
                ))}
              </DropdownMenuSubContent>
            </DropdownMenuSub>

            {folders.length > 0 && (
              <DropdownMenuSub>
                <DropdownMenuSubTrigger>
                  <FolderTree className="mr-2 size-3.5" />
                  Move to folder
                </DropdownMenuSubTrigger>
                <DropdownMenuSubContent>
                  <DropdownMenuItem onClick={() => onMoveFolder(null)}>
                    Root (none)
                  </DropdownMenuItem>
                  {folders.map((f) => (
                    <DropdownMenuItem key={f} onClick={() => onMoveFolder(f)}>
                      {f}
                    </DropdownMenuItem>
                  ))}
                </DropdownMenuSubContent>
              </DropdownMenuSub>
            )}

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

      <AlertDialog open={confirmDelete} onOpenChange={setConfirmDelete}>
        <AlertDialogContent onClick={(e) => e.stopPropagation()}>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete “{asset.title || "Untitled"}”?</AlertDialogTitle>
            <AlertDialogDescription>
              This permanently removes the asset and its version history.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={onDelete}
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
