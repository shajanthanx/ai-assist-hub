"use client";

import Link from "next/link";
import { Layers, PanelLeft, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { UserMenu } from "./UserMenu";

export interface Crumb {
  label: string;
  muted?: boolean;
}

interface Props {
  crumbs: Crumb[];
  onToggleSidebar: () => void;
  onOpenSearch: () => void;
}

export function WorkspaceTopBar({ crumbs, onToggleSidebar, onOpenSearch }: Props) {
  return (
    <header className="flex h-12 shrink-0 items-center gap-2 border-b border-hairline bg-background px-3">
      <Button
        variant="ghost"
        size="icon"
        className="size-7 text-ink-subtle"
        onClick={onToggleSidebar}
        aria-label="Toggle sidebar"
      >
        <PanelLeft className="size-4" />
      </Button>

      <Link href="/dashboard" className="flex items-center gap-2" aria-label="Dashboard">
        <span className="flex size-6 items-center justify-center rounded-md bg-primary text-primary-foreground">
          <Layers className="size-3.5" />
        </span>
      </Link>

      <nav className="flex min-w-0 items-center gap-1.5 text-sm">
        {crumbs.map((c, i) => (
          <span key={i} className="flex min-w-0 items-center gap-1.5">
            {i > 0 && <span className="text-ink-tertiary">/</span>}
            <span className={`truncate ${c.muted ? "text-ink-subtle" : "text-foreground"}`}>
              {c.label}
            </span>
          </span>
        ))}
      </nav>

      <button
        onClick={onOpenSearch}
        className="ml-auto flex h-7 items-center gap-2 rounded-md border border-hairline bg-surface-1 px-2.5 text-xs text-ink-subtle transition-colors hover:bg-surface-2"
      >
        <Search className="size-3.5" />
        <span className="hidden sm:inline">Search</span>
        <kbd className="ml-1 font-mono text-[10px] text-ink-tertiary">⌘K</kbd>
      </button>

      <ThemeToggle className="size-7" />
      <UserMenu />
    </header>
  );
}
