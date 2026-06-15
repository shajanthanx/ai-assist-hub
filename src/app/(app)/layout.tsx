import type { ReactNode } from "react";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

// Protected routes must never be statically prerendered or CDN-cached.
export const dynamic = "force-dynamic";

/**
 * Server-side auth gate for every route under (app). Validates the JWT with
 * getUser() (not getSession()) on each request and redirects unauthenticated
 * visitors to /login. Reading cookies here also forces these routes to render
 * dynamically, so protected pages are never statically prerendered or cached.
 * Middleware still refreshes the session cookie, but authorization no longer
 * depends on it alone.
 */
export default async function AppLayout({ children }: { children: ReactNode }) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  return <>{children}</>;
}
