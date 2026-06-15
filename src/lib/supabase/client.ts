import { createBrowserClient } from "@supabase/ssr";
import { supabaseEnv } from "./env";

let browserClient: ReturnType<typeof createBrowserClient> | undefined;

/**
 * Browser-side Supabase client (cookie-backed so SSR can read the session).
 * Memoized to avoid spawning multiple GoTrue instances.
 */
export function createClient() {
  if (browserClient) return browserClient;
  const { url, anonKey } = supabaseEnv();
  browserClient = createBrowserClient(url, anonKey);
  return browserClient;
}
