import { createClient } from "@/lib/supabase/client";
import { putAsset, putCollection, uid } from "./db";
import type { Asset, Collection } from "./types";

const SEED_FLAG = "seeded_v1";

/**
 * Seeds a new account with example data — exactly once per user, ever.
 *
 * The "already seeded" decision is stored in the user's Supabase metadata (not
 * derived from "is the asset list empty"), so it runs right after sign-up and
 * never again — even if the user later deletes all of their assets, and across
 * every device they log in from. The flag check reads the local session, so on
 * normal logins this is a no-op with no network round-trip.
 */
export async function ensureSeeded(): Promise<void> {
  const supabase = createClient();
  const {
    data: { session },
  } = await supabase.auth.getSession();
  const user = session?.user;
  if (!user) return;
  if (user.user_metadata?.[SEED_FLAG]) return;

  await seedDefaults();

  // Mark this user as seeded so it never runs again.
  await supabase.auth.updateUser({ data: { [SEED_FLAG]: true } });
}

async function seedDefaults(): Promise<void> {
  const now = Date.now();
  const collections: Collection[] = [
    { id: uid(), name: "Engineering", color: "#7c3aed", createdAt: now },
    { id: uid(), name: "Product", color: "#0ea5e9", createdAt: now + 1 },
    { id: uid(), name: "CrewAI", color: "#f59e0b", createdAt: now + 2 },
  ];
  for (const c of collections) await putCollection(c);

  const eng = collections[0].id;
  const prod = collections[1].id;
  const crew = collections[2].id;

  const assets: Asset[] = [
    {
      id: uid(),
      type: "prompt",
      title: "Code Review Prompt",
      collectionId: eng,
      folder: "Code Review",
      tags: ["claude", "review"],
      createdAt: now,
      updatedAt: now,
      content: `# Code Review

You are a senior engineer reviewing a pull request.

## Focus
- Correctness
- Readability
- Test coverage

## Input
\`\`\`
{{diff}}
\`\`\`

## Output
Return findings as a markdown list grouped by severity.
`,
    },
    {
      id: uid(),
      type: "template",
      title: "Jira RCA Template",
      collectionId: eng,
      folder: "Debugging",
      tags: ["jira", "rca"],
      createdAt: now + 10,
      updatedAt: now + 10,
      content: `# Root Cause Analysis: {{ticket_id}}

## Summary
{{summary}}

## Root Cause
{{root_cause}}

## Impact
{{impact}}

## Fix
{{fix}}

## Validation
{{validation}}
`,
    },
    {
      id: uid(),
      type: "rule",
      title: "Cursor Rules — TypeScript",
      collectionId: eng,
      folder: "Architecture",
      tags: ["cursor", "typescript"],
      createdAt: now + 20,
      updatedAt: now + 20,
      content: `# TypeScript Project Rules

- Prefer \`type\` aliases for unions, \`interface\` for object shapes.
- No \`any\`. Use \`unknown\` and narrow.
- Use named exports.
- Keep files under 300 lines.
`,
    },
    {
      id: uid(),
      type: "agent",
      title: "CrewAI Research Agent",
      collectionId: crew,
      folder: null,
      tags: ["crewai", "research"],
      createdAt: now + 30,
      updatedAt: now + 30,
      content: `# Research Agent

role: Senior Research Analyst
goal: Uncover cutting-edge developments in {{topic}}
backstory: |
  You work at a leading tech think tank. Known for
  insightful, well-cited reports.

tools:
  - web_search
  - scrape

allow_delegation: false
`,
    },
    {
      id: uid(),
      type: "knowledge",
      title: "Coding Standards",
      collectionId: eng,
      folder: null,
      tags: ["standards"],
      createdAt: now + 40,
      updatedAt: now + 40,
      content: `# Coding Standards

1. Small functions, single responsibility.
2. Boundaries: pure core, impure shell.
3. Test the seam, not the implementation.
4. Errors are values — return Result, don't throw across boundaries.
`,
    },
    {
      id: uid(),
      type: "snippet",
      title: "Reasoning Footer",
      collectionId: null,
      folder: null,
      tags: ["snippet"],
      createdAt: now + 50,
      updatedAt: now + 50,
      content: `Provide step-by-step reasoning, then a concise final answer.`,
    },
    {
      id: uid(),
      type: "configuration",
      title: "Filesystem MCP",
      collectionId: prod,
      folder: null,
      tags: ["mcp"],
      createdAt: now + 60,
      updatedAt: now + 60,
      content: `{
  "mcpServers": {
    "filesystem": {
      "command": "npx",
      "args": ["-y", "@modelcontextprotocol/server-filesystem", "/Users/me/projects"]
    }
  }
}
`,
    },
    {
      id: uid(),
      type: "prompt",
      title: "PRD Generator",
      collectionId: prod,
      folder: null,
      tags: ["prd", "product"],
      createdAt: now + 70,
      updatedAt: now + 70,
      content: `# PRD Generator

Generate a product requirements document for: {{feature}}

Include: Problem, Users, Goals, Non-goals, UX, Success metrics, Risks.
`,
    },
  ];
  for (const a of assets) await putAsset(a);
}
