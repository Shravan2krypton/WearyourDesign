"use client";

import Link from "next/link";
import { signIn } from "next-auth/react";
import { useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";

import { Container } from "@/components/ui/container";
import { Button } from "@/components/ui/button";
import { LogoMark } from "@/components/layout/logo";
import { siteConfig } from "@/config/site";
import { PRIVACY_VERSION, TERMS_VERSION } from "@/lib/legal";

function GoogleMark() {
  return (
    <svg viewBox="0 0 24 24" className="h-4.5 w-4.5" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M23.5 12.27c0-.85-.08-1.66-.22-2.45H12v4.64h6.45a5.52 5.52 0 0 1-2.39 3.62v3h3.87c2.26-2.09 3.57-5.16 3.57-8.81Z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.96-1.07 7.94-2.91l-3.87-3c-1.07.72-2.45 1.15-4.07 1.15-3.13 0-5.78-2.11-6.73-4.96H1.29v3.1A12 12 0 0 0 12 24Z"
      />
      <path
        fill="#FBBC05"
        d="M5.27 14.28a7.2 7.2 0 0 1 0-4.56v-3.1H1.29a12 12 0 0 0 0 10.76l3.98-3.1Z"
      />
      <path
        fill="#EA4335"
        d="M12 4.77c1.76 0 3.34.6 4.58 1.8l3.44-3.44A11.98 11.98 0 0 0 12 0 12 12 0 0 0 1.29 6.62l3.98 3.1C6.22 6.88 8.87 4.77 12 4.77Z"
      />
    </svg>
  );
}

const AUTH_ERRORS: Record<string, string> = {
  OAuthSignin: "Could not start Google sign-in. Please try again.",
  OAuthCallback: "Google sign-in failed. Please try again.",
  OAuthCreateAccount: "Your account could not be created. Please try again.",
  AccessDenied: "Access was denied. Please try again.",
  Configuration: "Sign-in is not configured correctly. Contact support.",
  Default: "Something went wrong during sign-in. Please try again.",
};

function AuthForm({ mode }: { mode: "login" | "register" }) {
  const searchParams = useSearchParams();
  const next = searchParams.get("next") ?? "/";
  const errorCode = searchParams.get("error");
  const [pending, setPending] = useState(false);
  const [consented, setConsented] = useState(false);
  const [consentError, setConsentError] = useState<string | null>(null);

  const isLogin = mode === "login";
  const error = errorCode ? (AUTH_ERRORS[errorCode] ?? AUTH_ERRORS.Default) : null;

  const onGoogle = () => {
    // Registration requires explicit consent before OAuth starts. Login is
    // exempt — returning users only see the consent screen if they have no
    // consent record for the current document versions.
    if (!isLogin && !consented) {
      setConsentError(
        "Please read and accept the Terms & Conditions and Privacy Policy to create your account.",
      );
      return;
    }
    setPending(true);
    void signIn("google", {
      callbackUrl: next.startsWith("/") ? next : "/",
    });
  };

  return (
    <section className="flex flex-1 items-center py-16 sm:py-24">
      <Container size="narrow">
        <div className="mx-auto max-w-md">
          <div className="mb-6 flex justify-center">
            <LogoMark className="h-12 w-12" />
          </div>
          <p className="wyd-eyebrow text-center">{siteConfig.shortName} Account</p>
          <h1 className="mt-3 text-center font-serif text-4xl font-medium tracking-tight text-espresso sm:text-5xl">
            {isLogin ? "Welcome back" : "Join WYD"}
          </h1>
          <p className="mt-3 text-center text-sm leading-relaxed text-warm-grey">
            {isLogin
              ? "Sign in to access your orders, wishlist and saved designs."
              : "Create a free account to save designs and check out faster."}
          </p>

          {error ? (
            <p
              role="alert"
              className="mt-6 rounded-sm border border-red-800/30 bg-red-800/5 px-4 py-3 text-sm text-red-800"
            >
              {error}
            </p>
          ) : null}

          {!isLogin ? (
            <div className="mt-6">
              <label className="flex cursor-pointer items-start gap-3 text-sm text-espresso">
                <input
                  type="checkbox"
                  checked={consented}
                  onChange={(e) => {
                    setConsented(e.target.checked);
                    if (e.target.checked) setConsentError(null);
                  }}
                  className="mt-0.5 h-4 w-4 shrink-0 accent-[#B58B62]"
                />
                <span>
                  I have read and agree to the{" "}
                  <Link
                    href="/terms"
                    target="_blank"
                    className="underline underline-offset-4 hover:text-sand"
                  >
                    Terms &amp; Conditions
                  </Link>{" "}
                  <span className="text-warm-grey/70">(v{TERMS_VERSION})</span> and the{" "}
                  <Link
                    href="/privacy"
                    target="_blank"
                    className="underline underline-offset-4 hover:text-sand"
                  >
                    Privacy Policy
                  </Link>{" "}
                  <span className="text-warm-grey/70">(v{PRIVACY_VERSION})</span>.
                </span>
              </label>
              {consentError ? (
                <p role="alert" className="mt-2 text-sm text-red-800">
                  {consentError}
                </p>
              ) : null}
            </div>
          ) : null}

          <div className="mt-6">
            <Button
              type="button"
              onClick={onGoogle}
              disabled={pending}
              className="w-full"
            >
              <GoogleMark />
              {pending ? "Redirecting to Google…" : "Continue with Google"}
            </Button>
          </div>

          <div className="mt-8 rounded-md border border-border bg-soft/50 p-5">
            <p className="text-xs font-medium uppercase tracking-[0.14em] text-warm-grey">
              First time?
            </p>
            <p className="mt-2 text-xs leading-relaxed text-warm-grey">
              {isLogin
                ? "Signing in with Google creates your WYD account automatically — no password needed."
                : "Use the same Google button — your account is created on first sign-in."}
            </p>
          </div>

          <p className="mt-8 text-center text-sm text-warm-grey">
            {isLogin ? "New to WYD? " : "Already have an account? "}
            <Link
              href={isLogin ? "/register" : "/login"}
              className="font-medium text-espresso underline-offset-4 hover:text-sand hover:underline"
            >
              {isLogin ? "Create an account" : "Sign in"}
            </Link>
          </p>
          <p className="mt-2 text-center text-xs text-warm-grey/70">
            Secured by Google · your session is stored in an httpOnly cookie.
          </p>
        </div>
      </Container>
    </section>
  );
}

export function AuthFormRoute({ mode }: { mode: "login" | "register" }) {
  return (
    <Suspense>
      <AuthForm mode={mode} />
    </Suspense>
  );
}
