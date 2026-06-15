"use client";

import CodeMirror from "@uiw/react-codemirror";
import { markdown } from "@codemirror/lang-markdown";
import { EditorView } from "@codemirror/view";
import { useEffect, useMemo, useRef, useState } from "react";
import { vscodeDark } from "@uiw/codemirror-theme-vscode";
import { editorTheme, variableHighlight } from "./editor-extensions";
import {
  useAsset,
  useAssets,
  useCollections,
  useSaveAsset,
  useSnapshotVersion,
} from "@/lib/workspace/hooks";
import { ASSET_TYPE_META } from "@/lib/workspace/types";
import { listFolders } from "@/lib/workspace/folders";
import { MarkdownPreview } from "./MarkdownPreview";
import { TagInput } from "./TagInput";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import {
  History,
  Copy,
  Check,
  FolderTree,
  Layers,
  ChevronDown,
  Eye,
  Columns2,
  Pencil,
} from "lucide-react";

type PreviewMode = "edit" | "split" | "preview";

interface Props {
  assetId: string;
  onToggleVersions: () => void;
  versionsOpen: boolean;
}

export function Editor({ assetId, onToggleVersions, versionsOpen }: Props) {
  const { data: asset } = useAsset(assetId);
  const { data: assets = [] } = useAssets();
  const { data: collections = [] } = useCollections();
  const save = useSaveAsset();
  const snapshot = useSnapshotVersion();

  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [tags, setTags] = useState<string[]>([]);
  const [copied, setCopied] = useState(false);
  const [mode, setMode] = useState<PreviewMode>("edit");
  const [folderInput, setFolderInput] = useState("");

  const lastSavedRef = useRef<{ title: string; content: string; tags: string[] }>({
    title: "",
    content: "",
    tags: [],
  });
  const lastVersionedRef = useRef<string>("");

  useEffect(() => {
    if (!asset) return;
    setTitle(asset.title);
    setContent(asset.content);
    setTags(asset.tags);
    lastSavedRef.current = { title: asset.title, content: asset.content, tags: asset.tags };
    lastVersionedRef.current = asset.content;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [asset?.id]);

  // Re-sync when the asset changes externally (e.g. a version restore). Autosaves
  // keep asset.content === lastSavedRef, so active typing is never clobbered.
  useEffect(() => {
    if (!asset) return;
    if (
      asset.content !== lastSavedRef.current.content ||
      asset.title !== lastSavedRef.current.title
    ) {
      setTitle(asset.title);
      setContent(asset.content);
      setTags(asset.tags);
      lastSavedRef.current = { title: asset.title, content: asset.content, tags: asset.tags };
      lastVersionedRef.current = asset.content;
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [asset?.updatedAt]);

  // Debounced auto-save
  useEffect(() => {
    if (!asset) return;
    const dirty =
      title !== lastSavedRef.current.title ||
      content !== lastSavedRef.current.content ||
      JSON.stringify(tags) !== JSON.stringify(lastSavedRef.current.tags);
    if (!dirty) return;
    const t = setTimeout(() => {
      save.mutate({ ...asset, title, content, tags, updatedAt: Date.now() });
      lastSavedRef.current = { title, content, tags };
    }, 500);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [title, content, tags, asset]);

  // Version snapshot when idle 5s after change
  useEffect(() => {
    if (!asset) return;
    if (content === lastVersionedRef.current) return;
    const t = setTimeout(() => {
      if (content !== lastVersionedRef.current) {
        snapshot.mutate({ ...asset, title, content, tags });
        lastVersionedRef.current = content;
      }
    }, 5000);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [content, title, tags, asset]);

  const extensions = useMemo(
    () => [markdown(), variableHighlight, editorTheme, EditorView.lineWrapping],
    [],
  );

  const tagSuggestions = useMemo(
    () => Array.from(new Set(assets.flatMap((a) => a.tags))).sort(),
    [assets],
  );
  const folderOptions = useMemo(
    () => listFolders(assets.filter((a) => a.collectionId === asset?.collectionId)),
    [assets, asset?.collectionId],
  );

  if (!asset) {
    return (
      <div className="flex h-full items-center justify-center text-ink-subtle">Select an asset</div>
    );
  }

  const meta = ASSET_TYPE_META[asset.type];
  const collection = collections.find((c) => c.id === asset.collectionId);

  const setCollection = (collectionId: string | null) =>
    save.mutate({ ...asset, collectionId, updatedAt: Date.now() });
  const setFolder = (folder: string | null) =>
    save.mutate({ ...asset, folder: folder?.trim() ? folder.trim() : null, updatedAt: Date.now() });

  const copy = async () => {
    await navigator.clipboard.writeText(content);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  const wordCount = content.trim() ? content.trim().split(/\s+/).length : 0;

  return (
    <div className="flex h-full flex-col bg-background">
      {/* Title row */}
      <div className="flex items-center gap-3 border-b border-hairline px-6 py-3">
        <div className="size-2 shrink-0 rounded-full" style={{ background: meta.color }} />
        <span className="font-mono text-[10px] uppercase tracking-widest text-ink-subtle">
          {meta.label}
        </span>
        <Input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="border-0 bg-transparent px-0 text-lg font-semibold shadow-none focus-visible:ring-0"
          placeholder="Untitled"
        />
        <Button variant="ghost" size="sm" onClick={copy}>
          {copied ? <Check className="size-4" /> : <Copy className="size-4" />}
          <span className="ml-1.5 text-xs">{copied ? "Copied" : "Copy"}</span>
        </Button>
        <Button variant={versionsOpen ? "secondary" : "ghost"} size="sm" onClick={onToggleVersions}>
          <History className="size-4" />
          <span className="ml-1.5 text-xs">History</span>
        </Button>
      </div>

      {/* Metadata row: collection, folder, preview toggle */}
      <div className="flex flex-wrap items-center gap-2 border-b border-hairline px-6 py-2">
        {/* Collection selector */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button className="flex items-center gap-1.5 rounded-md border border-hairline bg-surface-1 px-2 py-1 text-xs text-ink-muted hover:bg-surface-2">
              <Layers className="size-3.5 text-ink-subtle" />
              <span className="max-w-32 truncate">{collection?.name ?? "No collection"}</span>
              <ChevronDown className="size-3 text-ink-tertiary" />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start" className="w-48">
            <DropdownMenuItem onClick={() => setCollection(null)}>No collection</DropdownMenuItem>
            {collections.map((c) => (
              <DropdownMenuItem key={c.id} onClick={() => setCollection(c.id)}>
                <span
                  className="mr-2 size-2 rounded-full"
                  style={{ background: c.color ?? "var(--ink-tertiary)" }}
                />
                {c.name}
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>

        {/* Folder selector */}
        <Popover>
          <PopoverTrigger asChild>
            <button className="flex items-center gap-1.5 rounded-md border border-hairline bg-surface-1 px-2 py-1 text-xs text-ink-muted hover:bg-surface-2">
              <FolderTree className="size-3.5 text-ink-subtle" />
              <span className="max-w-40 truncate">{asset.folder ?? "No folder"}</span>
              <ChevronDown className="size-3 text-ink-tertiary" />
            </button>
          </PopoverTrigger>
          <PopoverContent align="start" className="w-56 p-2">
            <Input
              value={folderInput}
              onChange={(e) => setFolderInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && folderInput.trim()) {
                  setFolder(folderInput.trim());
                  setFolderInput("");
                }
              }}
              placeholder="New folder path…"
              className="h-7 text-xs"
            />
            <div className="mt-2 max-h-48 overflow-y-auto">
              <button
                onClick={() => setFolder(null)}
                className="block w-full rounded px-2 py-1 text-left text-xs text-ink-muted hover:bg-accent"
              >
                Root (no folder)
              </button>
              {folderOptions.map((f) => (
                <button
                  key={f}
                  onClick={() => setFolder(f)}
                  className="block w-full truncate rounded px-2 py-1 text-left text-xs text-ink-muted hover:bg-accent"
                >
                  {f}
                </button>
              ))}
            </div>
          </PopoverContent>
        </Popover>

        <div className="ml-auto">
          <ToggleGroup
            type="single"
            value={mode}
            onValueChange={(v) => v && setMode(v as PreviewMode)}
            size="sm"
            variant="outline"
          >
            <ToggleGroupItem value="edit" aria-label="Edit" className="h-7 px-2">
              <Pencil className="size-3.5" />
            </ToggleGroupItem>
            <ToggleGroupItem value="split" aria-label="Split" className="h-7 px-2">
              <Columns2 className="size-3.5" />
            </ToggleGroupItem>
            <ToggleGroupItem value="preview" aria-label="Preview" className="h-7 px-2">
              <Eye className="size-3.5" />
            </ToggleGroupItem>
          </ToggleGroup>
        </div>
      </div>

      {/* Tags row */}
      <div className="border-b border-hairline px-6 py-2">
        <TagInput value={tags} onChange={setTags} suggestions={tagSuggestions} />
      </div>

      {/* Body */}
      <div className="flex min-h-0 flex-1">
        {mode !== "preview" && (
          <div
            className={`min-h-0 overflow-auto ${mode === "split" ? "w-1/2 border-r border-hairline" : "w-full"}`}
          >
            <CodeMirror
              value={content}
              onChange={(v) => setContent(v)}
              extensions={extensions}
              theme={vscodeDark}
              basicSetup={{
                lineNumbers: false,
                foldGutter: false,
                highlightActiveLine: false,
                highlightActiveLineGutter: false,
              }}
              style={{ height: "100%" }}
            />
          </div>
        )}
        {mode !== "edit" && (
          <div className={mode === "split" ? "w-1/2" : "w-full"}>
            <MarkdownPreview content={content} />
          </div>
        )}
      </div>

      {/* Footer */}
      <div className="flex items-center justify-between border-t border-hairline px-6 py-1.5 font-mono text-[10px] uppercase tracking-widest text-ink-subtle">
        <span>
          {wordCount} words · {content.length} chars
        </span>
        <span>auto-saved</span>
      </div>
    </div>
  );
}
