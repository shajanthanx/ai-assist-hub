import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ASSET_TYPES, ASSET_TYPE_META } from "@/lib/workspace/types";

// A few asset-type rows for the faux screenshot's left rail.
const RAIL_TYPES = ASSET_TYPES.slice(0, 5);

// Fake asset rows for the middle list pane of the screenshot.
const MOCK_ROWS: { title: string; type: (typeof ASSET_TYPES)[number] }[] = [
  { title: "Code review assistant", type: "prompt" },
  { title: "Support triage agent", type: "agent" },
  { title: "Weekly report template", type: "template" },
  { title: "House style guide", type: "rule" },
  { title: "Onboarding knowledge", type: "knowledge" },
];

export function Hero() {
  return (
    <section className="relative overflow-hidden">
      <div className="mx-auto max-w-6xl px-6 pb-16 pt-20 sm:pt-28">
        <div className="mx-auto max-w-3xl text-center">
          <p className="font-mono text-[11px] uppercase tracking-widest text-ink-subtle">
            AI ASSET HUB
          </p>
          <h1 className="mt-5 text-balance text-4xl font-semibold tracking-display text-foreground sm:text-5xl lg:text-6xl">
            The workspace for your AI assets
          </h1>
          <p className="mx-auto mt-5 max-w-xl text-balance text-base text-ink-muted sm:text-lg">
            Prompts, agents, rules and templates — versioned, organized, and a keystroke away. One
            calm, fast home for everything you write for AI.
          </p>
          <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Button size="lg" asChild>
              <Link href="/signup">
                Get started free
                <ArrowRight className="size-4" />
              </Link>
            </Button>
            <Button variant="secondary" size="lg" asChild>
              <Link href="/login">Sign in</Link>
            </Button>
          </div>
        </div>

        {/* Framed faux product screenshot */}
        <div className="mt-16 rounded-xl border border-hairline bg-surface-1 p-2 shadow-2xl">
          <div className="overflow-hidden rounded-lg border border-hairline bg-background">
            {/* Window chrome */}
            <div className="flex items-center gap-1.5 border-b border-hairline px-4 py-2.5">
              <span className="size-2.5 rounded-full bg-surface-3" />
              <span className="size-2.5 rounded-full bg-surface-3" />
              <span className="size-2.5 rounded-full bg-surface-3" />
              <span className="ml-3 font-mono text-[10px] uppercase tracking-widest text-ink-tertiary">
                ai-asset-hub
              </span>
            </div>

            {/* 3-pane workspace */}
            <div className="grid h-[320px] grid-cols-[180px_1fr] sm:h-[400px] sm:grid-cols-[200px_minmax(0,1fr)_minmax(0,1.2fr)]">
              {/* Left rail */}
              <div className="hidden flex-col gap-1 border-r border-hairline p-3 sm:flex">
                <p className="px-2 py-1.5 font-mono text-[10px] uppercase tracking-widest text-ink-tertiary">
                  Library
                </p>
                {RAIL_TYPES.map((type) => (
                  <div
                    key={type}
                    className="flex items-center gap-2.5 rounded-md px-2 py-1.5 text-xs text-ink-subtle"
                  >
                    <span
                      className="size-2 rounded-full"
                      style={{ background: ASSET_TYPE_META[type].color }}
                      aria-hidden
                    />
                    {ASSET_TYPE_META[type].label}
                  </div>
                ))}
              </div>

              {/* Middle list */}
              <div className="flex flex-col border-r border-hairline">
                <div className="flex items-center justify-between border-b border-hairline px-4 py-2.5">
                  <span className="text-xs font-medium text-foreground">All assets</span>
                  <span className="font-mono text-[10px] text-ink-tertiary">
                    {MOCK_ROWS.length}
                  </span>
                </div>
                <div className="flex flex-col">
                  {MOCK_ROWS.map((row, i) => (
                    <div
                      key={row.title}
                      className={`flex items-center gap-2.5 border-b border-hairline/60 px-4 py-3 ${
                        i === 0 ? "bg-surface-2" : ""
                      }`}
                    >
                      <span
                        className="size-2 shrink-0 rounded-full"
                        style={{ background: ASSET_TYPE_META[row.type].color }}
                        aria-hidden
                      />
                      <div className="min-w-0">
                        <p className="truncate text-xs font-medium text-foreground">{row.title}</p>
                        <p className="mt-0.5 truncate font-mono text-[10px] uppercase tracking-wider text-ink-tertiary">
                          {ASSET_TYPE_META[row.type].label}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Right editor */}
              <div className="hidden flex-col sm:flex">
                <div className="flex items-center gap-2 border-b border-hairline px-4 py-2.5">
                  <span
                    className="size-2 rounded-full"
                    style={{ background: ASSET_TYPE_META.prompt.color }}
                    aria-hidden
                  />
                  <span className="text-xs font-medium text-foreground">Code review assistant</span>
                </div>
                <div className="flex flex-1 flex-col gap-2.5 p-4 font-mono text-[11px] leading-relaxed text-ink-subtle">
                  <span className="text-ink-muted">## Role</span>
                  <span>You are a meticulous senior engineer.</span>
                  <span>Review the diff in {"{{language}}"} for:</span>
                  <span className="pl-3">- correctness and edge cases</span>
                  <span className="pl-3">- readability and naming</span>
                  <span className="pl-3">- {"{{team_conventions}}"}</span>
                  <span className="mt-2 text-ink-muted">## Output</span>
                  <span>Return findings as a checklist.</span>
                  <span className="mt-1 inline-block h-4 w-1.5 bg-ink-subtle/40" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
