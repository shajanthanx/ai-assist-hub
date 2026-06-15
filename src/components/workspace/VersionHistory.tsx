"use client";

import { useState } from "react";
import { diffLines } from "diff";
import { toast } from "sonner";
import { useAsset, useSaveAsset, useVersions, useDeleteVersion } from "@/lib/workspace/hooks";
import type { AssetVersion } from "@/lib/workspace/types";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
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
import { X, RotateCcw, MoreHorizontal, Copy, Trash2, ArrowLeft } from "lucide-react";

interface Props {
  assetId: string;
  onClose: () => void;
}

function fmt(ts: number) {
  return new Date(ts).toLocaleString(undefined, {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function VersionHistory({ assetId, onClose }: Props) {
  const { data: versions = [] } = useVersions(assetId);
  const { data: asset } = useAsset(assetId);
  const save = useSaveAsset();
  const deleteVersion = useDeleteVersion();

  const [selected, setSelected] = useState<AssetVersion | null>(null);
  const [restoreTarget, setRestoreTarget] = useState<AssetVersion | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<AssetVersion | null>(null);

  const doRestore = (v: AssetVersion) => {
    if (!asset) return;
    save.mutate({ ...asset, title: v.title, content: v.content, updatedAt: Date.now() });
    toast.success("Version restored");
    setSelected(null);
  };

  return (
    <div className="flex h-full w-80 shrink-0 flex-col border-l border-hairline bg-background">
      <div className="flex items-center justify-between border-b border-hairline px-4 py-3">
        <div className="flex items-center gap-2">
          {selected && (
            <button
              onClick={() => setSelected(null)}
              className="text-ink-subtle hover:text-foreground"
              aria-label="Back"
            >
              <ArrowLeft className="size-4" />
            </button>
          )}
          <div>
            <div className="font-mono text-[10px] uppercase tracking-widest text-ink-subtle">
              Version History
            </div>
            <div className="text-sm font-semibold">
              {selected ? fmt(selected.createdAt) : `${versions.length} versions`}
            </div>
          </div>
        </div>
        <Button variant="ghost" size="icon" className="size-7" onClick={onClose} aria-label="Close">
          <X className="size-4" />
        </Button>
      </div>

      {selected ? (
        <VersionDetail
          version={selected}
          currentContent={asset?.content ?? ""}
          onRestore={() => setRestoreTarget(selected)}
        />
      ) : versions.length === 0 ? (
        <div className="p-6 text-center text-sm text-ink-subtle">
          Versions appear here as you edit. A snapshot is taken a few seconds after each change.
        </div>
      ) : (
        <div className="flex-1 overflow-y-auto">
          {versions.map((v, i) => (
            <div
              key={v.id}
              role="button"
              tabIndex={0}
              onClick={() => setSelected(v)}
              onKeyDown={(e) => {
                if (e.key === "Enter") setSelected(v);
              }}
              className="group cursor-pointer border-b border-hairline/60 p-4 transition-colors hover:bg-accent/40"
            >
              <div className="flex items-center justify-between">
                <span className="font-mono text-[10px] uppercase tracking-widest text-ink-subtle">
                  {i === 0 ? "Latest snapshot" : `v${versions.length - i}`}
                </span>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <button
                      onClick={(e) => e.stopPropagation()}
                      className="rounded p-1 text-ink-subtle opacity-0 hover:bg-surface-2 hover:text-foreground group-hover:opacity-100"
                      aria-label="Version actions"
                    >
                      <MoreHorizontal className="size-3.5" />
                    </button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" onClick={(e) => e.stopPropagation()}>
                    <DropdownMenuItem onClick={() => setRestoreTarget(v)}>
                      <RotateCcw className="mr-2 size-3.5" />
                      Restore
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      onClick={async () => {
                        await navigator.clipboard.writeText(v.content);
                        toast.success("Version copied");
                      }}
                    >
                      <Copy className="mr-2 size-3.5" />
                      Copy
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem
                      className="text-destructive focus:text-destructive"
                      onClick={() => setDeleteTarget(v)}
                    >
                      <Trash2 className="mr-2 size-3.5" />
                      Delete
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
              <div className="mt-1 text-xs text-ink-subtle">{fmt(v.createdAt)}</div>
              <div className="mt-1 line-clamp-1 text-sm font-medium">{v.title}</div>
              <p className="mt-1 line-clamp-2 font-mono text-[11px] text-ink-tertiary">
                {v.content.slice(0, 160)}
              </p>
            </div>
          ))}
        </div>
      )}

      {/* Restore confirm */}
      <AlertDialog open={!!restoreTarget} onOpenChange={(o) => !o && setRestoreTarget(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Restore this version?</AlertDialogTitle>
            <AlertDialogDescription>
              The current content will be replaced with this snapshot. A new version is saved, so
              this is reversible.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={() => restoreTarget && doRestore(restoreTarget)}>
              Restore
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Delete confirm */}
      <AlertDialog open={!!deleteTarget} onOpenChange={(o) => !o && setDeleteTarget(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete this version?</AlertDialogTitle>
            <AlertDialogDescription>
              This snapshot will be permanently removed.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              onClick={() => {
                if (deleteTarget) {
                  deleteVersion.mutate({ id: deleteTarget.id, assetId });
                  if (selected?.id === deleteTarget.id) setSelected(null);
                  toast.success("Version deleted");
                }
              }}
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

function VersionDetail({
  version,
  currentContent,
  onRestore,
}: {
  version: AssetVersion;
  currentContent: string;
  onRestore: () => void;
}) {
  const parts = diffLines(version.content, currentContent);
  const changed = parts.some((p) => p.added || p.removed);

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <Tabs defaultValue="diff" className="flex min-h-0 flex-1 flex-col">
        <div className="flex items-center gap-2 px-4 pt-3">
          <TabsList className="h-7">
            <TabsTrigger value="diff" className="text-xs">
              Diff vs current
            </TabsTrigger>
            <TabsTrigger value="full" className="text-xs">
              Full content
            </TabsTrigger>
          </TabsList>
          <Button size="sm" className="ml-auto h-7" onClick={onRestore}>
            <RotateCcw className="size-3.5" />
            <span className="ml-1 text-xs">Restore</span>
          </Button>
        </div>

        <TabsContent value="diff" className="min-h-0 flex-1 overflow-auto px-3 py-2">
          {!changed ? (
            <p className="p-3 text-xs text-ink-subtle">Identical to the current content.</p>
          ) : (
            <pre className="font-mono text-[11px] leading-relaxed">
              {parts.flatMap((part, i) => {
                const lines = part.value.replace(/\n$/, "").split("\n");
                const cls = part.added
                  ? "bg-success/10 text-success"
                  : part.removed
                    ? "bg-destructive/10 text-destructive"
                    : "text-ink-subtle";
                const sign = part.added ? "+" : part.removed ? "−" : " ";
                return lines.map((line, j) => (
                  <div
                    key={`${i}-${j}`}
                    className={`whitespace-pre-wrap break-words rounded px-2 ${cls}`}
                  >
                    <span className="select-none opacity-50">{sign} </span>
                    {line || " "}
                  </div>
                ));
              })}
            </pre>
          )}
        </TabsContent>

        <TabsContent value="full" className="min-h-0 flex-1 overflow-auto px-3 py-2">
          <pre className="whitespace-pre-wrap break-words font-mono text-[11px] leading-relaxed text-ink-muted">
            {version.content}
          </pre>
        </TabsContent>
      </Tabs>
    </div>
  );
}
