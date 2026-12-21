import type { Metadata } from "next";
import Link from "next/link";

import { LegalPage, LegalPlaceholder, LegalSection } from "@/components/legal/legal-page";
import { PRIVACY_VERSION, TERMS_VERSION, LEGAL_CONTACT } from "@/lib/legal";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "How WearYourDesign collects, uses and protects your personal information.",
};

export default function PrivacyPolicyPage() {
  return (
    <LegalPage eyebrow="Legal" title="Privacy Policy" updated="January 2026">
      <p className="text-[15px] leading-relaxed text-warm-grey">
        WearYourDesign (&quot;WYD&quot;, &quot;we&quot;, &quot;us&quot;) operates the
        wearyourdesign e-commerce experience. This policy explains what information we
        collect, why we collect it, how it is stored and the choices you have. By creating
        an account or placing an order you agree to the practices described here. See also
        our <Link href="/terms">Terms &amp; Conditions</Link>.
      </p>

      <LegalSection title="1. Information we collect">
        <ul className="list-disc space-y-2 pl-5">
          <li><strong>Account information</strong> — your name, email address and profile
            photo provided by Google when you sign in.</li>
          <li><strong>Contact details</strong> — phone number and delivery addresses you
            choose to save.</li>
          <li><strong>Order information</strong> — products purchased, sizes/colours,
            custom design references, prices, order history and fulfilment status.</li>
          <li><strong>Design content</strong> — artwork, images and text you upload or
            create in the Design Studio, stored as structured design documents.</li>
          <li><strong>Usage data</strong> — pages visited, features used and device/browser
            information collected automatically through cookies and similar technologies.</li>
        </ul>
      </LegalSection>

      <LegalSection title="2. Google authentication">
        <p>
          We use Google OAuth for sign-in. Google shares your basic profile (name, email,
          profile picture) with us under Google&apos;s own privacy terms. We never receive
          or store your Google password. Your role and account status are managed
          exclusively by our systems — never by information you submit.
        </p>
      </LegalSection>

      <LegalSection title="3. How we use your information">
        <ul className="list-disc space-y-2 pl-5">
          <li>To create and secure your account and authenticate sessions.</li>
          <li>To process orders, payments, custom designs and deliveries.</li>
          <li>To provide customer support and respond to inquiries.</li>
          <li>To prevent fraud, abuse and security incidents.</li>
          <li>To meet legal, tax and accounting obligations.</li>
        </ul>
      </LegalSection>

      <LegalSection title="4. Cookies and sessions">
        <p>
          We use strictly necessary cookies to keep you signed in (an httpOnly session
          cookie managed by our authentication provider). We do not use advertising
          trackers. You can clear cookies at any time, though signing out will end your
          session.
        </p>
      </LegalSection>

      <LegalSection title="5. Data storage and security">
        <p>
          Data is stored in Neon PostgreSQL databases hosted on infrastructure provided by
          our cloud partners, with encrypted connections in transit. Access is restricted
          to authorised systems and personnel. No method of transmission or storage is
          completely secure; we maintain reasonable administrative and technical
          safeguards and will notify you of breaches where required by law.
        </p>
      </LegalSection>

      <LegalSection title="6. Third-party services">
        <p>
          We rely on Google (authentication), Neon (database hosting), Vercel (application
          hosting) and payment/delivery partners where enabled. Each provider processes
          data under its own privacy terms and only for the purpose of delivering its
          service to us.
        </p>
      </LegalSection>

      <LegalSection title="7. Data retention and deletion">
        <p>
          We retain account, order and design data for as long as your account is active
          and as required for legal, tax and dispute purposes. You may request deletion of
          your account and associated personal data by contacting us; order records may be
          retained in anonymised or legally required form. Consent records are retained to
          demonstrate compliance.
        </p>
      </LegalSection>

      <LegalSection title="8. Your rights">
        <p>
          Depending on your jurisdiction you may have rights to access, correct, export or
          delete your personal data, and to object to or restrict certain processing. To
          exercise these rights, contact us at{' '}
          <LegalPlaceholder>{LEGAL_CONTACT.email}</LegalPlaceholder>. We may need to verify
          your identity before acting on a request.
        </p>
      </LegalSection>

      <LegalSection title="9. Children">
        <p>
          Our services are not directed at children under 18. We do not knowingly collect
          personal information from minors.
        </p>
      </LegalSection>

      <LegalSection title="10. Changes to this policy">
        <p>
          We may update this policy from time to time. Material changes will be reflected
          by an updated &quot;Last updated&quot; date and, where appropriate, a request to
          re-accept the revised terms. Continued use of the service after changes take
          effect constitutes acceptance of the updated policy.
        </p>
      </LegalSection>

      <LegalSection title="11. Contact">
        <p>
          Privacy questions or requests:{' '}
          <LegalPlaceholder>{LEGAL_CONTACT.email}</LegalPlaceholder>
          {' '}· Grievance officer:{' '}
          <LegalPlaceholder>{LEGAL_CONTACT.grievanceOfficer}</LegalPlaceholder>
          <br />
          <LegalPlaceholder>{LEGAL_CONTACT.address}</LegalPlaceholder>
        </p>
      </LegalSection>

      <p className="mt-10 rounded-sm border border-border bg-soft/40 px-5 py-4 text-xs leading-relaxed text-warm-grey">
        Document version {PRIVACY_VERSION} · related document:{' '}
        <Link href="/terms" className="text-espresso underline underline-offset-4">
          Terms &amp; Conditions v{TERMS_VERSION}
        </Link>
      </p>
    </LegalPage>
  );
}
