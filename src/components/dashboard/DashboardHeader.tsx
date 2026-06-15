"use client";

import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { QuickCreate } from "./QuickCreate";

interface Props {
  assetCount: number;
  collectionCount: number;
}

export function DashboardHeader({ assetCount, collectionCount }: Props) {
  const assetLabel = assetCount === 1 ? "asset" : "assets";
  const collectionLabel = collectionCount === 1 ? "collection" : "collections";

  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div className="space-y-1">
        <p className="font-mono text-[11px] uppercase tracking-widest text-ink-subtle">Overview</p>
        <h1 className="text-2xl font-semibold tracking-tight text-foreground">Your workspace</h1>
        <p className="text-sm text-ink-subtle">
          {assetCount} {assetLabel} across {collectionCount} {collectionLabel}.
        </p>
      </div>

      <div className="flex items-center gap-2">
        <QuickCreate />
        <Link
          href="/workspace"
          className="inline-flex items-center gap-1 text-sm text-primary transition-colors hover:text-primary-hover"
        >
          Open workspace
          <ArrowUpRight className="size-4" />
        </Link>
      </div>
    </div>
  );
}
