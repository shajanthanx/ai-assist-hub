import type { Metadata } from "next";
import Link from "next/link";

import { SignupForm } from "@/components/auth/SignupForm";

export const metadata: Metadata = {
  title: "Create your account",
};

export default function SignupPage() {
  return (
    <div className="space-y-8">
      <div className="space-y-2">
        <p className="font-mono text-[11px] uppercase tracking-widest text-ink-subtle">
          Get started
        </p>
        <h1 className="text-2xl font-semibold tracking-tight text-foreground">
          Create your account
        </h1>
        <p className="text-sm text-ink-subtle">
          Start organizing your prompts, agents, rules and templates.
        </p>
      </div>

      <SignupForm />

      <p className="text-sm text-ink-subtle">
        Already have an account?{" "}
        <Link href="/login" className="font-medium text-primary hover:underline">
          Sign in
        </Link>
      </p>
    </div>
  );
}
