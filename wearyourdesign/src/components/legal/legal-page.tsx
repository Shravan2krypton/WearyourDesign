import type { ReactNode } from "react";

import { Container } from "@/components/ui/container";
import { Reveal } from "@/components/shared/reveal";

interface LegalPageProps {
  eyebrow: string;
  title: string;
  updated: string;
  children: ReactNode;
}

/** Shared shell for legal documents — readable measure, WYD typography. */
export function LegalPage({ eyebrow, title, updated, children }: LegalPageProps) {
  return (
    <section className="border-b border-border bg-surface">
      <Container className="py-12 sm:py-16">
        <Reveal>
          <p className="wyd-eyebrow">{eyebrow}</p>
          <h1 className="mt-3 max-w-3xl font-serif text-4xl font-medium leading-[1.05] tracking-tight text-espresso sm:text-5xl">
            {title}
          </h1>
          <p className="mt-4 text-sm text-warm-grey">Last updated: {updated}</p>
        </Reveal>
      </Container>
      <Container className="max-w-3xl pb-16 sm:pb-20">{children}</Container>
    </section>
  );
}

export function LegalSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="mt-10">
      <h2 className="font-serif text-2xl font-medium text-espresso">{title}</h2>
      <div className="mt-3 space-y-3 text-[15px] leading-relaxed text-warm-grey [&_a]:text-espresso [&_a]:underline [&_a]:underline-offset-4 [&_strong]:font-medium [&_strong]:text-espresso">
        {children}
      </div>
    </section>
  );
}

export function LegalPlaceholder({ children }: { children: ReactNode }) {
  return <em className="text-espresso/70">{children}</em>;
}
