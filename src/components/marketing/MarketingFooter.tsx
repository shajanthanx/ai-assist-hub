import Link from "next/link";
import { Layers } from "lucide-react";

const COLUMNS: { heading: string; links: { label: string; href: string }[] }[] = [
  {
    heading: "Product",
    links: [
      { label: "Features", href: "/#features" },
      { label: "Asset types", href: "/#asset-types" },
      { label: "Sign in", href: "/login" },
      { label: "Get started", href: "/signup" },
    ],
  },
  {
    heading: "Company",
    links: [
      { label: "About", href: "/#" },
      { label: "Blog", href: "/#" },
      { label: "Privacy", href: "/#" },
      { label: "Terms", href: "/#" },
    ],
  },
];

export function MarketingFooter() {
  return (
    <footer className="border-t border-hairline">
      <div className="mx-auto grid max-w-6xl gap-10 px-6 py-16 sm:grid-cols-2 lg:grid-cols-4">
        <div className="lg:col-span-2">
          <Link href="/" className="flex items-center gap-2.5">
            <span className="flex size-7 items-center justify-center rounded-md bg-primary text-primary-foreground">
              <Layers className="size-4" />
            </span>
            <span className="text-sm font-semibold tracking-tight text-foreground">
              AI Asset Hub
            </span>
          </Link>
          <p className="mt-4 max-w-xs text-xs leading-relaxed text-ink-subtle">
            The workspace for your AI assets. Prompts, agents, rules and templates — versioned,
            organized, and a keystroke away.
          </p>
        </div>
        {COLUMNS.map((column) => (
          <div key={column.heading}>
            <h3 className="font-mono text-[11px] font-medium uppercase tracking-widest text-ink-subtle">
              {column.heading}
            </h3>
            <ul className="mt-4 space-y-3">
              {column.links.map((link) => (
                <li key={link.label}>
                  <Link
                    href={link.href}
                    className="text-sm text-ink-subtle transition-colors hover:text-foreground"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="border-t border-hairline">
        <div className="mx-auto max-w-6xl px-6 py-6">
          <p className="text-xs text-ink-tertiary">
            © {new Date().getFullYear()} AI Asset Hub. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}
