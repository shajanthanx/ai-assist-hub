"use client";

import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
  CommandShortcut,
} from "@/components/ui/command";
import { useAssets } from "@/lib/workspace/hooks";
import { ASSET_TYPES, ASSET_TYPE_META, type AssetType } from "@/lib/workspace/types";
import { History, LayoutDashboard, Plus } from "lucide-react";

interface Props {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  onSelect: (id: string) => void;
  onCreate: (type: AssetType) => void;
  onToggleVersions: () => void;
  onGoDashboard: () => void;
}

export function CommandPalette({
  open,
  onOpenChange,
  onSelect,
  onCreate,
  onToggleVersions,
  onGoDashboard,
}: Props) {
  const { data: assets = [] } = useAssets();

  const run = (fn: () => void) => {
    onOpenChange(false);
    fn();
  };

  return (
    <CommandDialog open={open} onOpenChange={onOpenChange}>
      <CommandInput placeholder="Search assets or run a command…" />
      <CommandList>
        <CommandEmpty>No results.</CommandEmpty>

        <CommandGroup heading="Quick actions">
          {ASSET_TYPES.map((t) => {
            const meta = ASSET_TYPE_META[t];
            return (
              <CommandItem
                key={t}
                value={`new ${meta.label} create`}
                onSelect={() => run(() => onCreate(t))}
              >
                <Plus className="mr-2 size-4 text-ink-subtle" />
                New {meta.label}
                <span className="ml-2 size-2 rounded-full" style={{ background: meta.color }} />
              </CommandItem>
            );
          })}
          <CommandItem value="toggle version history" onSelect={() => run(onToggleVersions)}>
            <History className="mr-2 size-4 text-ink-subtle" />
            Toggle version history
            <CommandShortcut>⌘⇧H</CommandShortcut>
          </CommandItem>
          <CommandItem value="go to dashboard" onSelect={() => run(onGoDashboard)}>
            <LayoutDashboard className="mr-2 size-4 text-ink-subtle" />
            Go to dashboard
          </CommandItem>
        </CommandGroup>

        <CommandSeparator />

        <CommandGroup heading="Assets">
          {assets.map((a) => {
            const meta = ASSET_TYPE_META[a.type];
            return (
              <CommandItem
                key={a.id}
                value={`${a.title} ${a.tags.join(" ")} ${a.content.slice(0, 200)}`}
                onSelect={() => run(() => onSelect(a.id))}
              >
                <span className="mr-2 size-2 rounded-full" style={{ background: meta.color }} />
                <span className="truncate">{a.title || "Untitled"}</span>
                <span className="ml-auto font-mono text-[10px] uppercase tracking-widest text-ink-subtle">
                  {meta.label}
                </span>
              </CommandItem>
            );
          })}
        </CommandGroup>
      </CommandList>
    </CommandDialog>
  );
}
