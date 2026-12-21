import type { Metadata } from "next";
import Link from "next/link";

import { LegalPage, LegalPlaceholder, LegalSection } from "@/components/legal/legal-page";
import { PRIVACY_VERSION, TERMS_VERSION, LEGAL_CONTACT } from "@/lib/legal";

export const metadata: Metadata = {
  title: "Terms & Conditions",
  description: "The terms that govern your use of the WearYourDesign store and Design Studio.",
};

export default function TermsPage() {
  return (
    <LegalPage eyebrow="Legal" title="Terms &amp; Conditions" updated="January 2026">
      <p className="text-[15px] leading-relaxed text-warm-grey">
        These Terms &amp; Conditions (&quot;Terms&quot;) govern your access to and use of the
        WearYourDesign website, store and Design Studio (the &quot;Service&quot;). By creating
        an account, placing an order or using the Service you agree to be bound by these
        Terms and our <Link href="/privacy">Privacy Policy</Link>. If you do not agree, do
        not use the Service.
      </p>

      <LegalSection title="1. Acceptance of terms">
        <p>
          You must be at least 18 years old (or the age of majority in your jurisdiction)
          and capable of forming a binding contract to use the Service. Account creation
          requires explicit acceptance of these Terms and the Privacy Policy, recorded with
          the document versions you accepted.
        </p>
      </LegalSection>

      <LegalSection title="2. Accounts and responsibilities">
        <p>
          You are responsible for the accuracy of your account information, the security of
          your sign-in method (Google authentication), and all activity under your account.
          Notify us promptly of any unauthorised use. We may suspend accounts that violate
          these Terms.
        </p>
      </LegalSection>

      <LegalSection title="3. Products, orders and pricing">
        <p>
          Product descriptions, imagery and prices are provided in good faith but may
          contain errors; we may correct errors and cancel affected orders with a full
          refund. Prices are displayed in INR and are subject to change before an order is
          confirmed. An order is an offer to purchase — it is accepted when we confirm
          fulfilment. Applicable taxes and shipping are shown at checkout.
        </p>
      </LegalSection>

      <LegalSection title="4. Payments and refunds">
        <p>
          Payment methods made available at checkout are processed by our payment
          partners. We do not store full card or banking credentials. Refunds, where
          applicable, are issued to the original payment method within the timelines
          required by law and our published refund policy. Custom or personalised items
          may be non-refundable except where required by law or caused by our error.
        </p>
      </LegalSection>

      <LegalSection title="5. Customisation and Design Studio">
        <p>
          The Design Studio lets you create custom artwork for supported products.
          Customisation fees are calculated and displayed before purchase and are final at
          order confirmation. We may refuse designs that are technically unfeasible,
          unlawful or cannot be produced to quality standards, and will offer alternatives
          or a refund where this occurs before production begins.
        </p>
      </LegalSection>

      <LegalSection title="6. Your content and intellectual property">
        <p>
          You retain ownership of artwork, images and text you upload (&quot;Your
          Content&quot;). You grant us a limited licence to reproduce Your Content solely
          to manufacture, fulfil and support your order. We do not claim ownership of Your
          Content. You represent that you own or have rights to all content you upload and
          that it does not infringe any third-party rights.
        </p>
      </LegalSection>

      <LegalSection title="7. Prohibited content">
        <p>You may not upload or create content that:</p>
        <ul className="list-disc space-y-2 pl-5">
          <li>Infringes copyright, trademark, privacy or other rights of any person;</li>
          <li>Is unlawful, defamatory, obscene, hateful or harassing;</li>
          <li>Contains malware, viruses or malicious code;</li>
          <li>Impersonates any person or entity;</li>
          <li>Violates applicable laws or our community standards.</li>
        </ul>
        <p>
          We may remove content and terminate accounts that breach this section, and may
          refuse to fulfil orders containing prohibited content.
        </p>
      </LegalSection>

      <LegalSection title="8. Order cancellation and modification">
        <p>
          You may request cancellation before production begins; after that, cancellations
          are subject to our fulfilment capacity and applicable fees. Address or design
          modifications are permitted only before production starts. We will notify you of
          any charges or limitations.
        </p>
      </LegalSection>

      <LegalSection title="9. Shipping and delivery">
        <p>
          Delivery estimates shown at checkout are indicative, not guaranteed. Risk of loss
          passes on delivery to the address you provide. You are responsible for providing
          an accurate, deliverable address.
        </p>
      </LegalSection>

      <LegalSection title="10. Returns and exchanges">
        <p>
          Eligible returns and exchanges are handled per our published returns policy,
          subject to condition, hygiene and customisation constraints. Custom-designed
          items are generally final sale unless defective or misdescribed.
        </p>
      </LegalSection>

      <LegalSection title="11. Limitation of liability">
        <p>
          To the maximum extent permitted by law, the Service is provided &quot;as
          is&quot;. We are not liable for indirect, incidental or consequential damages,
          lost profits or data loss. Our aggregate liability for any claim relating to an
          order is limited to the amount you paid for that order.
        </p>
      </LegalSection>

      <LegalSection title="12. Suspension and termination">
        <p>
          We may suspend or terminate access for breach of these Terms, suspected fraud,
          illegal activity or at our reasonable discretion. You may stop using the Service
          at any time; account deletion requests can be made via our contact channel.
        </p>
      </LegalSection>

      <LegalSection title="13. Changes to these terms">
        <p>
          We may update these Terms from time to time. Continued use after changes take
          effect constitutes acceptance. Material changes will be communicated and may
          require renewed consent before you continue using account features.
        </p>
      </LegalSection>

      <LegalSection title="14. Governing law and contact">
        <p>
          These Terms are governed by the laws of India, without regard to conflict-of-law
          rules. Disputes are subject to the exclusive jurisdiction of the courts of{' '}
          <LegalPlaceholder>[jurisdiction — to be confirmed]</LegalPlaceholder>.
          <br />
          Questions about these Terms:{' '}
          <LegalPlaceholder>{LEGAL_CONTACT.email}</LegalPlaceholder>
          {' '}· <LegalPlaceholder>{LEGAL_CONTACT.address}</LegalPlaceholder>
        </p>
      </LegalSection>

      <p className="mt-10 rounded-sm border border-border bg-soft/40 px-5 py-4 text-xs leading-relaxed text-warm-grey">
        Document version {TERMS_VERSION} · related document:{' '}
        <Link href="/privacy" className="text-espresso underline underline-offset-4">
          Privacy Policy v{PRIVACY_VERSION}
        </Link>
      </p>
    </LegalPage>
  );
}
