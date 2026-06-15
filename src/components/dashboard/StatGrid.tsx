"use client";

import { ASSET_TYPES, ASSET_TYPE_META, type Asset, type AssetType } from "@/lib/workspace/types";
import { iconFor, TINT_BG, TINT_TEXT } from "./asset-visuals";

interface Props {
  assets: Asset[];
}

export function StatGrid({ assets }: Props) {
  const counts = ASSET_TYPES.reduce(
    (acc, t) => {
      acc[t] = 0;
      return acc;
    },
    {} as Record<AssetType, number>,
  );
  for (const a of assets) {
    if (a.type in counts) counts[a.type] += 1;
  }

  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
      {ASSET_TYPES.map((t) => {
        const meta = ASSET_TYPE_META[t];
        const Icon = iconFor(t);
        return (
          <div key={t} className="rounded-lg border border-hairline bg-surface-1 p-4">
            <span
              className={`mb-3 flex size-9 items-center justify-center rounded-md ${TINT_BG[t]}`}
            >
              <Icon className={`size-4 ${TINT_TEXT[t]}`} />
            </span>
            <div className="text-2xl font-semibold tabular-nums text-foreground">{counts[t]}</div>
            <div className="text-xs text-ink-subtle">{meta.label}</div>
          </div>
        );
      })}
    </div>
  );
}
