"use client";

import Link from "next/link";
import { FolderOpen } from "lucide-react";
import type { Asset, Collection } from "@/lib/workspace/types";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface Props {
  collections: Collection[];
  assets: Asset[];
}

export function CollectionsOverview({ collections, assets }: Props) {
  const countFor = (id: string) => assets.filter((a) => a.collectionId === id).length;

  return (
    <Card className="rounded-lg border border-hairline bg-surface-1 shadow-none">
      <CardHeader className="px-5 py-4">
        <CardTitle className="text-sm font-semibold text-foreground">Collections</CardTitle>
      </CardHeader>
      <CardContent className="px-2 pb-2 pt-0">
        {collections.length === 0 ? (
          <div className="flex flex-col items-center gap-2 px-3 py-10 text-center">
            <FolderOpen className="size-5 text-ink-tertiary" />
            <p className="text-sm text-ink-subtle">No collections yet.</p>
          </div>
        ) : (
          <ul className="flex flex-col">
            {collections.map((c) => {
              const count = countFor(c.id);
              return (
                <li key={c.id}>
                  <Link
                    href={`/workspace?collection=${c.id}`}
                    className="flex items-center gap-3 rounded-md px-3 py-2.5 transition-colors hover:bg-surface-2"
                  >
                    <span
                      className="size-2.5 shrink-0 rounded-full"
                      style={
                        c.color
                          ? { backgroundColor: c.color }
                          : { backgroundColor: "var(--ink-tertiary)" }
                      }
                    />
                    <span className="min-w-0 flex-1 truncate text-sm text-foreground">
                      {c.name}
                    </span>
                    <span className="shrink-0 text-xs tabular-nums text-ink-tertiary">{count}</span>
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
