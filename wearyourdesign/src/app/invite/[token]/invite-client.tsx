"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { signIn } from "next-auth/react";
import { CheckCircle2, ShieldAlert } from "lucide-react";

import { Container } from "@/components/ui/container";
import { Button } from "@/components/ui/button";
import { LogoMark } from "@/components/layout/logo";
import { useAuth } from "@/features/auth/auth-context";

type State = "loading" | "signin" | "accepting" | "success" | "error";

export function InviteClient({ token }: { token: string }) {
  const { user, hydrated } = useAuth();
  const router = useRouter();
  const [state, setState] = useState<State>("loading");
  const [message, setMessage] = useState("");
  const [acceptedRole, setAcceptedRole] = useState<string | null>(null);
  const attempted = useRef(false);

  useEffect(() => {
    if (!hydrated) return;
    if (!user) {
      setState("signin");
      return;
    }
    if (attempted.current) return;
    attempted.current = true;
    setState("accepting");

    fetch("/api/invitations/accept", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ token }),
    })
      .then(async (res) => {
        const data = await res.json().catch(() => ({}));
        if (!res.ok) throw new Error(data.error ?? "Could not accept invitation");
        setState("success");
        setAcceptedRole(typeof data.role === "string" ? data.role : null);
        setMessage(
          data.role === "admin"
            ? "Welcome aboard — your admin access is now active."
            : "Welcome aboard — your employee access is now active.",
        );
        router.refresh();
      })
      .catch((err) => {
        setState("error");
        setMessage(err instanceof Error ? err.message : "Could not accept invitation");
      });
  }, [hydrated, user, token, router]);

  const onGoogle = () => {
    void signIn("google", { callbackUrl: `/invite/${token}` });
  };

  return (
    <section className="flex min-h-[60vh] items-center py-16">
      <Container className="max-w-lg text-center">
        <div className="mb-6 flex justify-center">
          <LogoMark className="h-12 w-12" />
        </div>
        {state === "loading" || state === "accepting" ? (
          <p className="text-sm text-warm-grey">
            {state === "accepting" ? "Activating your access…" : "Loading…"}
          </p>
        ) : null}

        {state === "signin" ? (
          <>
            <ShieldAlert className="mx-auto h-10 w-10 text-sand" aria-hidden="true" />
            <h1 className="mt-6 font-serif text-3xl font-medium text-espresso">
              You&apos;re invited to the WYD team
            </h1>
            <p className="mx-auto mt-4 max-w-md text-sm leading-relaxed text-warm-grey">
              Sign in with the Google account this invitation was sent to. Your
              staff access is activated automatically after sign-in.
            </p>
            <div className="mt-8">
              <Button onClick={onGoogle}>Continue with Google</Button>
            </div>
          </>
        ) : null}

        {state === "success" ? (
          <>
            <CheckCircle2 className="mx-auto h-12 w-12 text-emerald-600" aria-hidden="true" />
            <h1 className="mt-6 font-serif text-3xl font-medium text-espresso">
              Access activated
            </h1>
            <p className="mx-auto mt-4 max-w-md text-sm leading-relaxed text-warm-grey">
              {message}
            </p>
            <div className="mt-8 flex justify-center gap-3">
              <Button href={acceptedRole === "admin" ? "/admin" : "/employee"}>
                Go to dashboard
              </Button>
              <Button href="/" variant="outline">
                Back to shop
              </Button>
            </div>
          </>
        ) : null}

        {state === "error" ? (
          <>
            <ShieldAlert className="mx-auto h-10 w-10 text-red-600" aria-hidden="true" />
            <h1 className="mt-6 font-serif text-3xl font-medium text-espresso">
              Invitation problem
            </h1>
            <p className="mx-auto mt-4 max-w-md text-sm leading-relaxed text-warm-grey">
              {message}
            </p>
            <div className="mt-8 flex justify-center gap-3">
              <Button href="/login">Sign in</Button>
              <Button href="/" variant="outline">
                Back to shop
              </Button>
            </div>
          </>
        ) : null}
      </Container>
    </section>
  );
}
