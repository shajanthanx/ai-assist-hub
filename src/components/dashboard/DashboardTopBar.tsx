"use client";

import Link from "next/link";
import { Layers } from "lucide-react";
import { Button } from "@/components/ui/button";
import { UserMenu } from "./UserMenu";

export function DashboardTopBar() {
  return (
    <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-hairline bg-background/80 px-4 backdrop-blur sm:px-6">
      <Link href="/dashboard" className="flex items-center gap-2">
        <div className="flex size-7 items-center justify-center rounded-md bg-foreground text-background">
          <Layers className="size-4" />
        </div>
        <span className="text-sm font-semibold tracking-tight text-foreground">AI Asset Hub</span>
      </Link>

      <div className="flex items-center gap-2">
        <Button asChild size="sm">
          <Link href="/workspace">Open workspace</Link>
        </Button>
        <UserMenu />
      </div>
    </header>
  );
}
