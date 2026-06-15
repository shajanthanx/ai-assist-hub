"use client";

import Link from "next/link";
import { FileStack } from "lucide-react";
import { ASSET_TYPE_META, type Asset } from "@/lib/workspace/types";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { TINT_DOT } from "./asset-visuals";

function relativeTime(epoch: number): string {
  const diff = Date.now() - epoch;
  if (diff < 0) return "just now";
  const sec = Math.floor(diff / 1000);
  if (sec < 60) return "just now";
  const min = Math.floor(sec / 60);
  if (min < 60) return `${min}m ago`;
  const hr = Math.floor(min / 60);
  if (hr < 24) return `${hr}h ago`;
  const day = Math.floor(hr / 24);
  if (day < 7) return `${day}d ago`;
  const wk = Math.floor(day / 7);
  if (wk < 5) return `${wk}w ago`;
  const mo = Math.floor(day / 30);
  if (mo < 12) return `${mo}mo ago`;
  const yr = Math.floor(day / 365);
  return `${yr}y ago`;
}

interface Props {
  assets: Asset[];
}

export function RecentAssets({ assets }: Props) {
  const recent = assets.slice(0, 6);

  return (
    <Card className="rounded-lg border border-hairline bg-surface-1 shadow-none">
      <CardHeader className="px-5 py-4">
        <CardTitle className="text-sm font-semibold text-foreground">Recent</CardTitle>
      </CardHeader>
      <CardContent className="px-2 pb-2 pt-0">
        {recent.length === 0 ? (
          <div className="flex flex-col items-center gap-2 px-3 py-10 text-center">
            <FileStack className="size-5 text-ink-tertiary" />
            <p className="text-sm text-ink-subtle">No assets yet.</p>
          </div>
        ) : (
          <ul className="flex flex-col">
            {recent.map((a) => {
              const meta = ASSET_TYPE_META[a.type];
              return (
                <li key={a.id}>
                  <Link
                    href={`/workspace?asset=${a.id}`}
                    className="flex items-center gap-3 rounded-md px-3 py-2.5 transition-colors hover:bg-surface-2"
                  >
                    <span className={`size-2 shrink-0 rounded-full ${TINT_DOT[a.type]}`} />
                    <span className="min-w-0 flex-1 truncate text-sm text-foreground">
                      {a.title || "Untitled"}
                    </span>
                    <span className="shrink-0 text-xs text-ink-tertiary">
                      {relativeTime(a.updatedAt)}
                    </span>
                    <Badge
                      variant="outline"
                      className="shrink-0 border-hairline text-[10px] font-medium text-ink-subtle"
                    >
                      {meta.label}
                    </Badge>
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}
