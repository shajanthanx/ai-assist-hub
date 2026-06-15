import type { Metadata } from "next";
import Link from "next/link";

import { LoginForm } from "@/components/auth/LoginForm";

export const metadata: Metadata = {
  title: "Sign in",
};

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const { error } = await searchParams;
  const initialError =
    error === "confirm"
      ? "Your confirmation link was invalid or expired. Please sign in or sign up again."
      : undefined;

  return (
    <div className="space-y-8">
      <div className="space-y-2">
        <p className="font-mono text-[11px] uppercase tracking-widest text-ink-subtle">
          Welcome back
        </p>
        <h1 className="text-2xl font-semibold tracking-tight text-foreground">Sign in</h1>
        <p className="text-sm text-ink-subtle">Sign in to your AI Asset Hub workspace.</p>
      </div>

      <LoginForm initialError={initialError} />

      <p className="text-sm text-ink-subtle">
        Don&apos;t have an account?{" "}
        <Link href="/signup" className="font-medium text-primary hover:underline">
          Create one
        </Link>
      </p>
    </div>
  );
}
