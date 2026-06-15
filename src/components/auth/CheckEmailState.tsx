import Link from "next/link";
import { MailCheck } from "lucide-react";

import { Button } from "@/components/ui/button";

export function CheckEmailState({ email }: { email: string }) {
  return (
    <div className="flex flex-col items-center text-center">
      <span className="flex size-12 items-center justify-center rounded-full bg-primary/10 text-primary">
        <MailCheck className="size-6" aria-hidden="true" />
      </span>

      <h2 className="mt-5 text-xl font-semibold tracking-tight text-foreground">
        Check your email
      </h2>

      <p className="mt-2 text-sm text-ink-subtle">
        We sent a confirmation link to <strong className="text-foreground">{email}</strong>. Click
        it to finish creating your account.
      </p>

      <Button asChild variant="secondary" className="mt-6 w-full">
        <Link href="/login">Back to sign in</Link>
      </Button>
    </div>
  );
}
