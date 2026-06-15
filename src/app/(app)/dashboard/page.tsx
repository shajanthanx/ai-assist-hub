"use client";

import dynamic from "next/dynamic";

const Dashboard = dynamic(
  () => import("@/components/dashboard/Dashboard").then((m) => m.Dashboard),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-screen items-center justify-center text-sm text-ink-subtle">
        Loading dashboard…
      </div>
    ),
  },
);

export default function DashboardPage() {
  return <Dashboard />;
}
