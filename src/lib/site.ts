/**
 * Single source of truth for site identity + canonical URL, shared by the
 * root metadata, manifest, robots, and sitemap. Override the URL per-deploy
 * with NEXT_PUBLIC_SITE_URL (e.g. a custom domain); falls back to the Vercel
 * production domain.
 */
export const siteUrl = (
  process.env.NEXT_PUBLIC_SITE_URL ?? "https://ai-assist-hub.vercel.app"
).replace(/\/$/, "");

export const siteConfig = {
  name: "AI Asset Hub",
  title: "AI Asset Hub — Manage Prompts, Agents, Rules & Templates",
  description:
    "A focused workspace for managing your AI assets — prompts, agent instructions, rules, templates, knowledge and snippets — with version history, collections, and a command palette.",
  tagline: "The workspace for AI assets.",
  keywords: [
    "AI assets",
    "prompt management",
    "prompt library",
    "prompt manager",
    "AI agent instructions",
    "Cursor rules",
    "AI prompt templates",
    "prompt version control",
    "LLM prompt engineering",
    "prompt organizer",
  ],
} as const;
