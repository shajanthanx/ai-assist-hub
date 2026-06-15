/**
 * Reads the two public Supabase env vars, failing with an actionable message
 * if either is missing. Called lazily (inside the client factories) so a build
 * never crashes on missing env — only the first runtime use does, with a clear
 * error pointing at where to set them.
 */
export function supabaseEnv(): { url: string; anonKey: string } {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!url || !anonKey) {
    const missing = [
      !url && "NEXT_PUBLIC_SUPABASE_URL",
      !anonKey && "NEXT_PUBLIC_SUPABASE_ANON_KEY",
    ]
      .filter(Boolean)
      .join(", ");
    throw new Error(
      `Missing Supabase environment variable(s): ${missing}. ` +
        `Set them in .env.local for local dev, and in your Vercel project's ` +
        `Environment Variables (Project Settings → Environment Variables) for deployment. ` +
        `Find the values in the Supabase dashboard under Project Settings → API.`,
    );
  }

  return { url, anonKey };
}
