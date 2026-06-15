"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Sidebar, type SidebarFilter } from "./Sidebar";
import { AssetList } from "./AssetList";
import { Editor } from "./Editor";
import { VersionHistory } from "./VersionHistory";
import { CommandPalette } from "./CommandPalette";
import { WorkspaceTopBar, type Crumb } from "./WorkspaceTopBar";
import { useAssets, useCollections, useCreateAsset, qk } from "@/lib/workspace/hooks";
import { ASSET_TYPE_META, type AssetType } from "@/lib/workspace/types";
import { ensureSeeded } from "@/lib/workspace/seed";
import { getMeta, setMeta } from "@/lib/workspace/db";
import { useWorkspaceShortcuts } from "@/hooks/use-workspace-shortcuts";
import { Sparkles } from "lucide-react";

export function Workspace() {
  const router = useRouter();
  const qc = useQueryClient();
  const { data: assets } = useAssets();
  const { data: collections = [] } = useCollections();
  const createAsset = useCreateAsset();

  const [ready, setReady] = useState(false);
  const [filter, setFilter] = useState<SidebarFilter>({ kind: "all" });
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [versionsOpen, setVersionsOpen] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(true);

  // Init: seed (per-user), read URL deep-links, restore last opened.
  useEffect(() => {
    (async () => {
      try {
        await ensureSeeded();
      } catch (e) {
        const msg = e instanceof Error ? e.message : String(e);
        console.error("Seed failed:", msg);
        toast.error(`Couldn't load workspace data: ${msg}`);
      }
      const sp = new URLSearchParams(window.location.search);
      const urlAsset = sp.get("asset");
      const urlCollection = sp.get("collection");
      if (urlCollection) setFilter({ kind: "collection", id: urlCollection });
      const last = urlAsset ?? (await getMeta<string>("lastOpenedId"));
      if (last) setSelectedId(last);
      qc.invalidateQueries({ queryKey: qk.assets });
      qc.invalidateQueries({ queryKey: qk.collections });
      setReady(true);
    })();
  }, [qc]);

  // Default selection when none.
  useEffect(() => {
    if (!ready || selectedId) return;
    if (assets && assets.length > 0) setSelectedId(assets[0].id);
  }, [ready, assets, selectedId]);

  // Persist last opened.
  useEffect(() => {
    if (selectedId) setMeta("lastOpenedId", selectedId);
  }, [selectedId]);

  const handleCreate = async (type: AssetType) => {
    const collectionId =
      filter.kind === "collection"
        ? filter.id
        : filter.kind === "folder"
          ? filter.collectionId
          : null;
    const folder = filter.kind === "folder" ? filter.path : null;
    const created = await createAsset.mutateAsync({ type, collectionId, folder });
    setSelectedId(created.id);
    toast.success(`New ${ASSET_TYPE_META[type].label.toLowerCase()} created`);
  };

  useWorkspaceShortcuts({
    onPalette: () => setPaletteOpen((o) => !o),
    onToggleSidebar: () => setSidebarOpen((o) => !o),
    onToggleVersions: () => selectedId && setVersionsOpen((o) => !o),
    onNew: () => handleCreate("prompt"),
    onSave: () => toast.success("All changes saved"),
  });

  if (!ready) {
    return (
      <div className="flex h-screen items-center justify-center text-sm text-ink-subtle">
        Loading workspace…
      </div>
    );
  }

  const selected = assets?.find((a) => a.id === selectedId) ?? null;
  const crumbs: Crumb[] = [];
  if (selected) {
    const col = collections.find((c) => c.id === selected.collectionId);
    if (col) crumbs.push({ label: col.name, muted: true });
    if (selected.folder) {
      for (const seg of selected.folder.split("/")) crumbs.push({ label: seg, muted: true });
    }
    crumbs.push({ label: selected.title || "Untitled" });
  } else {
    crumbs.push({ label: "Workspace" });
  }

  return (
    <div className="flex h-screen w-full flex-col overflow-hidden bg-background text-foreground">
      <WorkspaceTopBar
        crumbs={crumbs}
        onToggleSidebar={() => setSidebarOpen((o) => !o)}
        onOpenSearch={() => setPaletteOpen(true)}
      />
      <div className="flex min-h-0 flex-1">
        {sidebarOpen && <Sidebar filter={filter} onFilter={setFilter} />}
        <AssetList
          filter={filter}
          selectedId={selectedId}
          onSelect={setSelectedId}
          onCreate={handleCreate}
        />
        <div className="min-w-0 flex-1">
          {selectedId ? (
            <Editor
              assetId={selectedId}
              onToggleVersions={() => setVersionsOpen((s) => !s)}
              versionsOpen={versionsOpen}
            />
          ) : (
            <EmptyState onCreate={() => handleCreate("prompt")} />
          )}
        </div>
        {versionsOpen && selectedId && (
          <VersionHistory assetId={selectedId} onClose={() => setVersionsOpen(false)} />
        )}
      </div>
      <CommandPalette
        open={paletteOpen}
        onOpenChange={setPaletteOpen}
        onSelect={setSelectedId}
        onCreate={handleCreate}
        onToggleVersions={() => selectedId && setVersionsOpen((o) => !o)}
        onGoDashboard={() => router.push("/dashboard")}
      />
    </div>
  );
}

function EmptyState({ onCreate }: { onCreate: () => void }) {
  return (
    <div className="flex h-full flex-col items-center justify-center gap-3 text-center">
      <div className="font-mono text-[10px] uppercase tracking-widest text-ink-subtle">
        ai/workspace
      </div>
      <div className="text-lg font-semibold">No asset selected</div>
      <div className="max-w-sm text-sm text-ink-subtle">
        Choose an asset from the list, or create a new one. Press{" "}
        <kbd className="rounded border border-hairline px-1 font-mono text-xs">⌘K</kbd> to search.
      </div>
      <button
        onClick={onCreate}
        className="mt-2 inline-flex items-center gap-1.5 rounded-md bg-primary px-3 py-1.5 text-sm font-medium text-primary-foreground hover:bg-primary-hover"
      >
        <Sparkles className="size-4" />
        New prompt
      </button>
    </div>
  );
}
