import Link from "next/link";

import { NewsletterForm } from "@/components/layout/newsletter-form";
import { Container } from "@/components/ui/container";
import { siteConfig } from "@/config/site";

const year = new Date().getFullYear();

function FooterColumn({
  title,
  links,
}: {
  title: string;
  links: readonly { label: string; href: string }[];
}) {
  return (
    <nav aria-label={title}>
      <h3 className="wyd-eyebrow wyd-eyebrow--light">{title}</h3>
      <ul className="mt-4 flex flex-col gap-2.5">
        {links.map((link) => (
          <li key={link.href + link.label}>
            <Link
              href={link.href}
              className="text-sm text-ivory/75 transition-colors hover:text-ivory"
            >
              {link.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

export function Footer() {
  return (
    <footer className="mt-auto bg-contrast text-ivory">
      {/* Newsletter band */}
      <div id="newsletter" className="border-b border-ivory/10">
        <Container className="py-14 sm:py-16">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-2 lg:items-end">
            <div>
              <p className="wyd-eyebrow wyd-eyebrow--sand">The WYD Edit</p>
              <h2 className="mt-3 font-serif text-3xl font-medium leading-tight sm:text-4xl">
                Style notes, studio drops &amp; early access.
              </h2>
              <p className="mt-3 max-w-md text-sm leading-relaxed text-ivory/60">
                Join the list for lookbook previews, Design Studio challenges and
                first access to limited runs.
              </p>
            </div>
            <NewsletterForm />
          </div>
        </Container>
      </div>

      {/* Link columns */}
      <Container className="grid grid-cols-2 gap-10 py-14 sm:grid-cols-3 lg:grid-cols-5">
        <div className="col-span-2 sm:col-span-3 lg:col-span-2">
          <Link href="/" className="inline-flex items-baseline gap-1.5" aria-label={`${siteConfig.name} — home`}>
            <span className="font-serif text-3xl font-semibold tracking-tight text-ivory">
              {siteConfig.shortName}
            </span>
          </Link>
          <p className="mt-4 max-w-xs text-sm leading-relaxed text-ivory/60">
            {siteConfig.description}
          </p>
          <ul className="mt-6 flex gap-5">
            {siteConfig.socialLinks.map((social) => (
              <li key={social.label}>
                <a
                  href={social.href}
                  target="_blank"
                  rel="noreferrer"
                  className="text-xs font-medium uppercase tracking-[0.14em] text-ivory/60 transition-colors hover:text-ivory"
                >
                  {social.label}
                </a>
              </li>
            ))}
          </ul>
        </div>
        <FooterColumn title="Shop" links={siteConfig.footer.shop} />
        <FooterColumn title="Company" links={siteConfig.footer.company} />
        <FooterColumn title="Support" links={siteConfig.footer.support} />
      </Container>

      {/* Bottom bar */}
      <div className="border-t border-ivory/10">
        <Container className="flex flex-col gap-2 py-6 text-xs text-ivory/50 sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {year} {siteConfig.name}. All rights reserved.
          </p>
          <p>Crafted in India · Designed for everyone</p>
        </Container>
      </div>
    </footer>
  );
}
