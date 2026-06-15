"use client";

import { useRouter } from "next/navigation";
import { Plus } from "lucide-react";
import { useCreateAsset } from "@/lib/workspace/hooks";
import { ASSET_TYPES, ASSET_TYPE_META, type AssetType } from "@/lib/workspace/types";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { iconFor, TINT_BG, TINT_TEXT } from "./asset-visuals";

export function QuickCreate() {
  const router = useRouter();
  const createAsset = useCreateAsset();

  async function handleCreate(type: AssetType) {
    if (createAsset.isPending) return;
    try {
      const asset = await createAsset.mutateAsync({ type });
      router.push(`/workspace?asset=${asset.id}`);
    } catch {
      // Mutation error state is tracked by React Query; surface stays put.
    }
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button size="sm" disabled={createAsset.isPending}>
          <Plus className="size-4" />
          New asset
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-52">
        <DropdownMenuLabel className="text-ink-subtle">Create new</DropdownMenuLabel>
        <DropdownMenuSeparator />
        {ASSET_TYPES.map((t) => {
          const meta = ASSET_TYPE_META[t];
          const Icon = iconFor(t);
          return (
            <DropdownMenuItem key={t} onSelect={() => void handleCreate(t)}>
              <span className={`flex size-5 items-center justify-center rounded ${TINT_BG[t]}`}>
                <Icon className={`size-3 ${TINT_TEXT[t]}`} />
              </span>
              {meta.label}
            </DropdownMenuItem>
          );
        })}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
