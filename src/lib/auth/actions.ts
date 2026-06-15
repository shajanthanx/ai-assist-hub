"use server";

import { headers } from "next/headers";
import { createClient } from "@/lib/supabase/server";

export type AuthResult =
  | { ok: true; requiresConfirmation?: boolean }
  | { ok: false; error: string };

export async function signIn(values: { email: string; password: string }): Promise<AuthResult> {
  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({
    email: values.email,
    password: values.password,
  });
  // Don't reveal which field was wrong.
  if (error) return { ok: false, error: "Invalid email or password." };
  return { ok: true };
}

export async function signUp(values: { email: string; password: string }): Promise<AuthResult> {
  const supabase = await createClient();
  const origin = (await headers()).get("origin") ?? "";
  const { data, error } = await supabase.auth.signUp({
    email: values.email,
    password: values.password,
    options: { emailRedirectTo: `${origin}/auth/confirm` },
  });
  if (error) return { ok: false, error: error.message };
  // With email confirmation on, no session is returned until the link is clicked.
  return { ok: true, requiresConfirmation: !data.session };
}

export async function signOut(): Promise<void> {
  const supabase = await createClient();
  await supabase.auth.signOut();
}
