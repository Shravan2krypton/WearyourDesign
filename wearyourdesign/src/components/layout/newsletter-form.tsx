"use client";

import { ArrowRight, CheckCircle2 } from "lucide-react";
import { useState, type FormEvent } from "react";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Newsletter capture — frontend-only validation and success state. */
export function NewsletterForm() {
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const value = email.trim();
    if (!EMAIL_RE.test(value)) {
      setError("Please enter a valid email address.");
      return;
    }
    setError(null);
    setDone(true);
  };

  if (done) {
    return (
      <div className="flex items-center gap-2.5 rounded-sm border border-ivory/20 bg-ivory/5 px-4 py-3.5">
        <CheckCircle2 className="h-5 w-5 shrink-0 text-sand" aria-hidden="true" />
        <p className="text-sm text-ivory">
          Welcome to the WYD edit — your first dispatch is on its way.
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} noValidate className="flex flex-col gap-2">
      <div className="flex flex-col gap-2 sm:flex-row">
        <label htmlFor="newsletter-email" className="sr-only">
          Email address
        </label>
        <input
          id="newsletter-email"
          type="email"
          autoComplete="email"
          placeholder="Your email address"
          value={email}
          onChange={(event) => {
            setEmail(event.target.value);
            if (error) setError(null);
          }}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? "newsletter-error" : undefined}
          className="h-11 flex-1 rounded-sm border border-ivory/25 bg-ivory/5 px-4 text-sm text-ivory placeholder:text-ivory/50 focus:border-sand focus:outline-none"
        />
        <button
          type="submit"
          className="inline-flex h-11 items-center justify-center gap-2 rounded-sm bg-ivory px-6 text-sm font-medium text-espresso transition-colors hover:bg-sand"
        >
          Subscribe
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
      {error ? (
        <p id="newsletter-error" role="alert" className="text-xs text-sand">
          {error}
        </p>
      ) : (
        <p className="text-xs text-ivory/50">
          One editorial email a week. Unsubscribe anytime.
        </p>
      )}
    </form>
  );
}
