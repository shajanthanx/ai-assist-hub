"use client";

import Link from "next/link";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { UserMenu } from "./UserMenu";

export function DashboardTopBar() {
  return (
    <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-hairline bg-background/80 px-4 backdrop-blur sm:px-6">
      <Link href="/dashboard" className="flex items-center gap-2">
        <Image
          src="/logo.png"
          alt="AI Asset Hub logo"
          width={28}
          height={28}
          className="size-7"
          priority
        />
        <span className="text-sm font-semibold tracking-tight text-foreground">AI Asset Hub</span>
      </Link>

      <div className="flex items-center gap-2">
        <Button asChild size="sm">
          <Link href="/workspace">Open workspace</Link>
        </Button>
        <ThemeToggle />
        <UserMenu />
      </div>
    </header>
  );
}
