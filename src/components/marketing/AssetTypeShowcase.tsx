import {
  Sparkles,
  Bot,
  FileText,
  Scale,
  BookOpen,
  Settings2,
  Code2,
  type LucideIcon,
} from "lucide-react";
import { ASSET_TYPES, ASSET_TYPE_META, type AssetType } from "@/lib/workspace/types";

// Map the icon name stored in ASSET_TYPE_META.icon to a lucide component.
const ICONS: Record<string, LucideIcon> = {
  Sparkles,
  Bot,
  FileText,
  Scale,
  BookOpen,
  Settings2,
  Code2,
};

const DESCRIPTIONS: Record<AssetType, string> = {
  prompt: "Reusable prompts you can refine, version, and drop in anywhere.",
  agent: "Standing instructions and personas that define how an agent behaves.",
  template: "Parameterized blueprints with {{variables}} for repeatable output.",
  rule: "Guardrails and style guides that keep every response on-brand.",
  knowledge: "Reference docs and context your assistants can draw on.",
  configuration: "Saved settings and model presets, ready to reuse.",
  snippet: "Short, taggable fragments of text or code you reach for often.",
};

export function AssetTypeShowcase() {
  return (
    <section id="asset-types" className="mx-auto max-w-6xl px-6 py-24">
      <div className="max-w-2xl">
        <p className="font-mono text-[11px] uppercase tracking-widest text-ink-subtle">
          One library
        </p>
        <h2 className="mt-4 text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
          Seven asset types, one workspace
        </h2>
        <p className="mt-4 text-balance text-ink-muted">
          Every kind of AI asset has a home — each with its own color, so you always know what
          you're looking at.
        </p>
      </div>

      <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {ASSET_TYPES.map((type) => {
          const meta = ASSET_TYPE_META[type];
          const Icon = ICONS[meta.icon] ?? Sparkles;
          return (
            <div
              key={type}
              className="rounded-lg border border-hairline bg-surface-1 p-5 transition-colors hover:border-hairline-strong"
            >
              <span
                className="flex size-9 items-center justify-center rounded-md"
                style={{
                  backgroundColor: `color-mix(in oklab, ${meta.color} 15%, transparent)`,
                  color: meta.color,
                }}
              >
                <Icon className="size-[18px]" />
              </span>
              <h3 className="mt-4 text-base font-medium tracking-tight text-foreground">
                {meta.label}
              </h3>
              <p className="mt-1.5 text-sm text-ink-subtle">{DESCRIPTIONS[type]}</p>
            </div>
          );
        })}
      </div>
    </section>
  );
}
