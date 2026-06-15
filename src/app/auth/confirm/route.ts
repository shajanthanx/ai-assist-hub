import { type EmailOtpType } from "@supabase/supabase-js";
import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";

/**
 * Handles the Supabase email-confirmation link.
 *
 * Prefers the verifier-independent `token_hash` + `type` OTP flow (set the
 * Supabase "Confirm signup" email template to:
 *   {{ .SiteURL }}/auth/confirm?token_hash={{ .TokenHash }}&type=signup
 * ), and falls back to the PKCE `code` flow used by the default template.
 */
export async function GET(request: NextRequest) {
  const { searchParams, origin } = new URL(request.url);
  const tokenHash = searchParams.get("token_hash");
  const type = searchParams.get("type") as EmailOtpType | null;
  const code = searchParams.get("code");
  const supabaseError = searchParams.get("error_description") ?? searchParams.get("error");
  const next = searchParams.get("next") ?? "/dashboard";

  const fail = (reason: string) =>
    NextResponse.redirect(
      new URL(`/login?error=confirm&reason=${encodeURIComponent(reason)}`, origin),
    );

  if (supabaseError) return fail(supabaseError);

  const supabase = await createClient();

  if (tokenHash && type) {
    const { error } = await supabase.auth.verifyOtp({ type, token_hash: tokenHash });
    if (!error) return NextResponse.redirect(new URL(next, origin));
    return fail(error.message);
  }

  if (code) {
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) return NextResponse.redirect(new URL(next, origin));
    return fail(error.message);
  }

  return fail("Missing confirmation token");
}
