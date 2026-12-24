"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

import { Container } from "@/components/ui/container";
import { Button } from "@/components/ui/button";
import { LogoMark } from "@/components/layout/logo";
import { PRIVACY_VERSION, TERMS_VERSION } from "@/lib/legal";

/**
 * Post-authentication consent screen. Reached via middleware whenever a
 * signed-in user has no consent record for the current document versions —
 * this is the only place consent is recorded, and only via POST /api/consent.
 */
export function ConsentForm({ next }: { next: string }) {
  const router = useRouter();
  const [accepted, setAccepted] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  const onAccept = async () => {
    if (!accepted) {
      setError("Please accept the Terms & Conditions and Privacy Policy to continue.");
      return;
    }
    setPending(true);
    setError(null);
    try {
      const res = await fetch("/api/consent", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          termsAccepted: true,
          privacyAccepted: true,
          method: "google",
        }),
      });
      if (!res.ok) {
        const data = (await res.json().catch(() => null)) as { error?: string } | null;
        throw new Error(data?.error ?? "Could not save your consent. Please try again.");
      }
      router.replace(next);
      router.refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong. Please try again.");
      setPending(false);
    }
  };

  return (
    <section className="flex flex-1 items-center py-16 sm:py-24">
      <Container size="narrow">
        <div className="mx-auto max-w-lg">
          <div className="mb-6 flex justify-center">
            <LogoMark className="h-12 w-12" />
          </div>
          <p className="wyd-eyebrow text-center">One last step</p>
          <h1 className="mt-3 text-center font-serif text-4xl font-medium tracking-tight text-espresso sm:text-5xl">
            Review &amp; accept
          </h1>
          <p className="mt-3 text-center text-sm leading-relaxed text-warm-grey">
            Before you continue, please review and accept our legal documents. You must
            accept both to use your account.
          </p>

          <div className="mt-8 space-y-3 rounded-md border border-border bg-soft/50 p-5 text-sm leading-relaxed text-warm-grey">
            <p>
              <Link href="/terms" target="_blank" className="font-medium text-espresso underline underline-offset-4">
                Terms &amp; Conditions
              </Link>{" "}
              <span className="text-warm-grey/70">(v{TERMS_VERSION})</span> — the rules for
              using WearYourDesign, including orders, customization, returns and liability.
            </p>
            <p>
              <Link href="/privacy" target="_blank" className="font-medium text-espresso underline underline-offset-4">
                Privacy Policy
              </Link>{" "}
              <span className="text-warm-grey/70">(v{PRIVACY_VERSION})</span> — how we
              collect, use and protect your personal information.
            </p>
          </div>

          <label className="mt-6 flex cursor-pointer items-start gap-3 text-sm text-espresso">
            <input
              type="checkbox"
              checked={accepted}
              onChange={(e) => {
                setAccepted(e.target.checked);
                if (e.target.checked) setError(null);
              }}
              className="mt-0.5 h-4 w-4 shrink-0 accent-[#B58B62]"
            />
            <span>
              I have read and agree to the{" "}
              <Link href="/terms" target="_blank" className="underline underline-offset-4">
                Terms &amp; Conditions
              </Link>{" "}
              and{" "}
              <Link href="/privacy" target="_blank" className="underline underline-offset-4">
                Privacy Policy
              </Link>
              .
            </span>
          </label>

          {error ? (
            <p role="alert" className="mt-4 text-sm text-red-800">
              {error}
            </p>
          ) : null}

          <Button type="button" onClick={onAccept} disabled={pending} className="mt-6 w-full">
            {pending ? "Saving…" : "Accept & continue"}
          </Button>

          <p className="mt-6 text-center text-xs leading-relaxed text-warm-grey/70">
            Your consent is recorded with the document versions you accepted. You can
            review the documents at any time from the footer.
          </p>
        </div>
      </Container>
    </section>
  );
}
