"use client";

import dynamic from "next/dynamic";

const Workspace = dynamic(
  () => import("@/components/workspace/Workspace").then((m) => m.Workspace),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-screen items-center justify-center text-sm text-ink-subtle">
        Loading workspace…
      </div>
    ),
  },
);

export default function WorkspacePage() {
  return <Workspace />;
}
