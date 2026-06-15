import type { ReactNode } from "react";
import Image from "next/image";
import { Check } from "lucide-react";

const valueProps = [
  "Version history for every prompt, agent and rule.",
  "Organize assets across workspaces with a command palette.",
  "Edit in a focused, VS Code-style editor.",
];

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="grid min-h-screen md:grid-cols-2">
      {/* Brand panel */}
      <aside className="hidden flex-col justify-between border-r border-hairline bg-surface-1 p-10 md:flex">
        <div className="flex items-center gap-2.5">
          <Image
            src="/logo.png"
            alt="AI Asset Hub logo"
            width={32}
            height={32}
            className="size-8"
            priority
          />
          <span className="text-sm font-semibold tracking-tight text-foreground">AI Asset Hub</span>
        </div>

        <div className="max-w-sm space-y-8">
          <div className="space-y-3">
            <p className="font-mono text-[11px] uppercase tracking-widest text-ink-subtle">
              The workspace for AI assets
            </p>
            <p className="text-lg font-medium leading-snug tracking-tight text-foreground">
              Notion for AI assets, GitHub for prompts, VS Code for prompt editing — combined.
            </p>
          </div>

          <ul className="space-y-3">
            {valueProps.map((prop) => (
              <li key={prop} className="flex items-start gap-2.5 text-sm text-ink-subtle">
                <Check className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
                <span>{prop}</span>
              </li>
            ))}
          </ul>
        </div>

        <p className="text-xs text-ink-tertiary">© {new Date().getFullYear()} AI Asset Hub</p>
      </aside>

      {/* Form column */}
      <main className="flex items-center justify-center px-6 py-12">
        <div className="w-full max-w-sm">{children}</div>
      </main>
    </div>
  );
}
