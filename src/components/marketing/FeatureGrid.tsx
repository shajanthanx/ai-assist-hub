import { Command, History, FolderTree, Hash, Code2, Cloud, type LucideIcon } from "lucide-react";

const FEATURES: {
  icon: LucideIcon;
  title: string;
  description: string;
}[] = [
  {
    icon: Command,
    title: "Command palette",
    description:
      "Jump to any asset, run an action, or create something new — all without lifting your hands off the keyboard.",
  },
  {
    icon: History,
    title: "Version history",
    description:
      "Every edit is saved. Browse past revisions, compare changes, and restore any version in a click.",
  },
  {
    icon: FolderTree,
    title: "Collections & folders",
    description:
      "Group related assets into collections and nest them in folders that mirror how your team actually works.",
  },
  {
    icon: Hash,
    title: "Tags",
    description:
      "Add flexible tags across types so the right prompt or rule surfaces the moment you need it.",
  },
  {
    icon: Code2,
    title: "Markdown editor with {{variables}}",
    description:
      "Write in a focused Markdown editor with first-class support for templated {{variables}}.",
  },
  {
    icon: Cloud,
    title: "Cloud sync across devices",
    description:
      "Your library stays in sync everywhere — start on your laptop, finish on your desktop, no exports.",
  },
];

export function FeatureGrid() {
  return (
    <section id="features" className="mx-auto max-w-6xl px-6 py-24">
      <div className="max-w-2xl">
        <p className="font-mono text-[11px] uppercase tracking-widest text-ink-subtle">
          Everything in one place
        </p>
        <h2 className="mt-4 text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
          Built for the way you work with AI
        </h2>
        <p className="mt-4 text-balance text-ink-muted">
          A focused toolkit for capturing, organizing, and reusing everything you write for AI —
          fast, versioned, and always within reach.
        </p>
      </div>

      <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {FEATURES.map((feature) => {
          const Icon = feature.icon;
          return (
            <div
              key={feature.title}
              className="rounded-lg border border-hairline bg-surface-1 p-6 transition-colors hover:border-hairline-strong"
            >
              <span className="flex size-9 items-center justify-center rounded-md bg-surface-3 text-ink-muted">
                <Icon className="size-[18px]" />
              </span>
              <h3 className="mt-4 text-lg font-medium tracking-tight text-foreground">
                {feature.title}
              </h3>
              <p className="mt-2 text-sm text-ink-subtle">{feature.description}</p>
            </div>
          );
        })}
      </div>
    </section>
  );
}
