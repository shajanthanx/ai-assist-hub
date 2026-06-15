"use client";

import Link from "next/link";
import { Sparkles } from "lucide-react";
import { useAssets, useCollections } from "@/lib/workspace/hooks";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { DashboardTopBar } from "./DashboardTopBar";
import { DashboardHeader } from "./DashboardHeader";
import { StatGrid } from "./StatGrid";
import { RecentAssets } from "./RecentAssets";
import { CollectionsOverview } from "./CollectionsOverview";

export function Dashboard() {
  const { data: assets = [], isLoading: assetsLoading } = useAssets();
  const { data: collections = [], isLoading: collectionsLoading } = useCollections();

  const isLoading = assetsLoading || collectionsLoading;

  return (
    <div className="min-h-screen bg-background">
      <DashboardTopBar />
      <main className="mx-auto max-w-6xl space-y-8 px-6 py-8">
        {isLoading ? (
          <DashboardSkeleton />
        ) : assets.length === 0 ? (
          <EmptyState />
        ) : (
          <>
            <DashboardHeader assetCount={assets.length} collectionCount={collections.length} />
            <StatGrid assets={assets} />
            <div className="grid gap-6 lg:grid-cols-3">
              <div className="lg:col-span-2">
                <RecentAssets assets={assets} />
              </div>
              <div className="lg:col-span-1">
                <CollectionsOverview collections={collections} assets={assets} />
              </div>
            </div>
          </>
        )}
      </main>
    </div>
  );
}

function EmptyState() {
  return (
    <div className="flex flex-col items-center justify-center rounded-lg border border-hairline bg-surface-1 px-6 py-20 text-center">
      <span className="mb-4 flex size-12 items-center justify-center rounded-lg bg-primary/15">
        <Sparkles className="size-6 text-primary" />
      </span>
      <h2 className="text-lg font-semibold tracking-tight text-foreground">Nothing here yet</h2>
      <p className="mt-1 max-w-sm text-sm text-ink-subtle">
        Create your first prompt, agent, or snippet to start building your asset library.
      </p>
      <Button asChild className="mt-6">
        <Link href="/workspace">Create your first asset</Link>
      </Button>
    </div>
  );
}

function DashboardSkeleton() {
  return (
    <>
      <div className="flex items-end justify-between">
        <div className="space-y-2">
          <Skeleton className="h-3 w-16" />
          <Skeleton className="h-7 w-48" />
          <Skeleton className="h-4 w-40" />
        </div>
        <Skeleton className="h-8 w-28" />
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
        {Array.from({ length: 7 }).map((_, i) => (
          <div key={i} className="rounded-lg border border-hairline bg-surface-1 p-4">
            <Skeleton className="mb-3 size-9 rounded-md" />
            <Skeleton className="h-7 w-10" />
            <Skeleton className="mt-2 h-3 w-16" />
          </div>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <div className="rounded-lg border border-hairline bg-surface-1 p-5">
            <Skeleton className="mb-4 h-4 w-20" />
            <div className="space-y-3">
              {Array.from({ length: 6 }).map((_, i) => (
                <Skeleton key={i} className="h-8 w-full" />
              ))}
            </div>
          </div>
        </div>
        <div className="lg:col-span-1">
          <div className="rounded-lg border border-hairline bg-surface-1 p-5">
            <Skeleton className="mb-4 h-4 w-24" />
            <div className="space-y-3">
              {Array.from({ length: 4 }).map((_, i) => (
                <Skeleton key={i} className="h-8 w-full" />
              ))}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
