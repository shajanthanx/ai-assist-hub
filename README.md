# AI Asset Hub

A focused workspace for managing your AI assets — prompts, agents, rules, templates, knowledge, configurations and snippets — with version history, collections & folders, a command palette, and a VS Code–style markdown editor. Built with **Next.js (App Router)**, **Supabase** (Postgres + Auth with Row-Level Security), **Tailwind v4** and **shadcn/ui**, in a dark, Linear-inspired design.

Your data is per-user and cloud-synced; sign in from anywhere and your workspace follows you.

---

## Quick start

You need a free [Supabase](https://supabase.com) project. After that it's three steps: **env → SQL → run**.

### 1. Add your Supabase credentials

```bash
cp .env.example .env.local
```

Open `.env.local` and paste the two values from your Supabase project (**Project Settings → API**):

```
NEXT_PUBLIC_SUPABASE_URL=https://YOUR-PROJECT.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-public-key
```

Both are safe to expose in the browser — access is enforced server-side by Row-Level Security. (No service-role key is needed.)

### 2. Create the database schema

In the Supabase dashboard, open **SQL Editor**, paste the contents of [`supabase/schema.sql`](./supabase/schema.sql), and **Run**. This creates the `collections`, `assets` and `asset_versions` tables, indexes, and per-user RLS policies. It's safe to re-run.

### 3. Choose how sign-up works

**Option A — no email confirmation (recommended for getting started).**
In the Supabase dashboard under **Authentication → Providers → Email**, turn **"Confirm email" OFF**. Sign-up then logs you straight in — no email round-trip, no link to click. This is the most reliable path, especially on corporate email (mail gateways often pre-open links and consume Supabase's single-use confirmation token before you click it, producing a misleading "link invalid or expired").

**Option B — keep email confirmation (production).**

1. Under **Authentication → URL Configuration**, set **Site URL** to your app origin (`http://localhost:3000` locally) and add `http://localhost:3000/auth/confirm` (plus your deployed `https://<domain>/auth/confirm`) to **Redirect URLs**.
2. Under **Authentication → Email Templates → Confirm signup**, change the link to the verifier-independent token-hash form (works across devices, unlike the default PKCE link):
   ```
   <a href="{{ .SiteURL }}/auth/confirm?token_hash={{ .TokenHash }}&type=signup">Confirm your email</a>
   ```
   The `/auth/confirm` handler already prefers this flow and falls back to the default `code` link.

### 4. Run it

```bash
npm install
npm run dev
```

Open <http://localhost:3000>, create an account, and you're in. A fresh account is seeded with a few example assets.

---

## Deploying to Vercel

1. Push this repo to GitHub and import it in [Vercel](https://vercel.com). The framework (Next.js) is auto-detected — no extra config or `vercel.json` needed.
2. Add the two environment variables (`NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`) in the Vercel project settings.
3. Add `https://<your-vercel-domain>/auth/confirm` to the Supabase Redirect URLs.
4. Deploy.

---

## Scripts

| Command          | Description              |
| ---------------- | ------------------------ |
| `npm run dev`    | Start the dev server     |
| `npm run build`  | Production build         |
| `npm run start`  | Run the production build |
| `npm run lint`   | Lint                     |
| `npm run format` | Format with Prettier     |

---

## Architecture

```
src/
  app/
    (marketing)/         Public landing page  →  /
    (auth)/              /login, /signup  (email + password)
    auth/confirm/        Email-confirmation route handler
    (app)/               Authenticated app  →  /dashboard, /workspace
    layout.tsx           Root layout (fonts, dark theme, providers)
    providers.tsx        React Query + Toaster
    globals.css          Design tokens (Linear dark system) + Tailwind v4
  components/
    marketing/ auth/ dashboard/ workspace/   Feature UIs
    ui/                  shadcn/ui primitives
  lib/
    supabase/            Browser + server clients, session middleware
    auth/                Server actions + zod schemas
    workspace/           db (Supabase), hooks (React Query), types, seed, folders
  middleware.ts          Refreshes the session and gates /dashboard & /workspace
supabase/schema.sql      Tables + indexes + RLS policies (run once)
```

- **Auth:** Supabase email/password via Server Actions + `@supabase/ssr`. `middleware.ts` refreshes the session and redirects unauthenticated users away from app routes.
- **Data:** All reads/writes go through `src/lib/workspace/db.ts` (Supabase) behind a stable React Query hook surface. RLS scopes every row to the signed-in user.
- **Design:** Dark-only, single lavender accent, four-step surface ladder — see [`DESIGN.md`](./DESIGN.md).

---

## Features

- Seven asset types, each with its own color and icon
- Collections, nested folders (tree view), and free-form tags
- Command palette (⌘K) with search + quick actions
- Version history with diff view, restore, and per-version actions (auto-snapshots on edit)
- Markdown editor with `{{variable}}` highlighting and live preview (edit / split / preview)
- Rename, duplicate, move between collections/folders, copy content
- Keyboard shortcuts: ⌘K palette · ⌘N new · ⌘B sidebar · ⌘S save · ⌘⇧H history
