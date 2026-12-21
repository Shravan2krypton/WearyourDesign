"use client";

import Image from "next/image";
import Link from "next/link";
import {
  ChevronRight,
  Heart,
  Package,
  PenTool,
  ShoppingBag,
  Trash2,
  User,
} from "lucide-react";

import { ASSETS } from "@/config/assets";
import { AddressManager } from "@/components/account/address-manager";
import { EmployeeProfileCard } from "@/components/account/employee-profile-card";
import { ProfileDetailsForm } from "@/components/account/profile-details-form";
import { AuthGate } from "@/components/auth/auth-gate";
import { Container } from "@/components/ui/container";
import { EmptyState } from "@/components/ui/empty-state";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/toast";
import { useAuth } from "@/features/auth/auth-context";
import { useCart } from "@/features/cart/cart-context";
import { useSavedDesigns } from "@/features/designs/saved-designs-context";
import { useWishlist } from "@/features/wishlist/wishlist-context";
import { formatPriceINR } from "@/lib/utils";

export default function ProfilePage() {
  return (
    <AuthGate>
      <ProfileContent />
    </AuthGate>
  );
}

function ProfileContent() {
  const { user, logout } = useAuth();
  const { count: cartCount, subtotal } = useCart();
  const { count: wishlistCount } = useWishlist();
  const { designs, deleteDesign } = useSavedDesigns();
  const { showToast } = useToast();

  const stats = [
    { label: "Saved designs", value: String(designs.length) },
    { label: "Wishlist", value: String(wishlistCount) },
    { label: "In bag", value: String(cartCount) },
    { label: "Bag total", value: formatPriceINR(subtotal) },
  ];

  const quickLinks = [
    { href: "/orders", icon: Package, label: "My Orders", hint: "Order history & tracking" },
    { href: "/wishlist", icon: Heart, label: "Wishlist", hint: `${wishlistCount} saved pieces` },
    { href: "/cart", icon: ShoppingBag, label: "Shopping Bag", hint: `${cartCount} items in bag` },
    { href: "/design-studio", icon: PenTool, label: "Design Studio", hint: "Create or remix a piece" },
  ];

  return (
    <>
      <section className="border-b border-border bg-surface">
        <Container className="py-12 sm:py-16">
          <div className="flex items-center gap-5">
            <span className="flex h-16 w-16 items-center justify-center rounded-full bg-soft text-espresso">
              <User className="h-7 w-7" aria-hidden="true" />
            </span>
            <div>
              <p className="wyd-eyebrow">My Account</p>
              <h1 className="mt-1 font-serif text-3xl font-medium tracking-tight text-espresso sm:text-4xl">
                {user?.name}
              </h1>
              <p className="mt-1 text-sm text-warm-grey">
                {user?.email} · {user?.role}
              </p>
              <button
                type="button"
                onClick={logout}
                className="mt-3 text-xs font-medium text-warm-grey underline-offset-4 transition-colors hover:text-espresso hover:underline"
              >
                Sign out
              </button>
            </div>
          </div>
        </Container>
      </section>

      <section className="py-12 sm:py-16">
        <Container>
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            {stats.map((stat) => (
              <div key={stat.label} className="rounded-md border border-border bg-surface p-5">
                <p className="text-xs uppercase tracking-[0.14em] text-warm-grey">{stat.label}</p>
                <p className="mt-2 font-serif text-2xl font-medium text-espresso">{stat.value}</p>
              </div>
            ))}
          </div>

          {/* Account management */}
          <div className="mt-12 space-y-6">
            <EmployeeProfileCard />
            <ProfileDetailsForm />
            <AddressManager />
          </div>

          {/* Saved Custom Designs */}
          <div className="mt-12">
            <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="wyd-eyebrow">Design Studio</p>
                <h2 className="mt-1 font-serif text-3xl font-medium text-espresso">
                  Saved <span className="italic text-sand">designs</span>
                </h2>
              </div>
              <Button href="/design-studio" size="sm">
                <PenTool className="h-4 w-4" aria-hidden="true" />
                New Design
              </Button>
            </div>

            {designs.length === 0 ? (
              <EmptyState
                illustrationSrc={ASSETS.illustrations.studioOnboarding}
                illustrationAlt="Design Studio onboarding illustration"
                title="No saved designs yet"
                description="Save any creation inside the Design Studio to reopen, edit, export, or add it to your bag later."
                action={<Button href="/design-studio">Enter Design Studio</Button>}
              />
            ) : (
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {designs.map((design) => {
                  const preview = design.previews[design.activeView] ?? design.previews.front;
                  return (
                    <article
                      key={design.id}
                      className="flex flex-col overflow-hidden rounded-md border border-border bg-surface"
                    >
                      <Link
                        href={`/design-studio?designId=${design.id}`}
                        className="relative aspect-[4/3] w-full bg-ivory"
                      >
                        {preview ? (
                          <Image
                            src={preview}
                            alt={`Saved design preview: ${design.title}`}
                            fill
                            unoptimized
                            className="object-contain p-3"
                          />
                        ) : (
                          <div className="flex h-full items-center justify-center text-xs text-warm-grey">
                            No preview cached
                          </div>
                        )}
                      </Link>
                      <div className="flex flex-1 flex-col p-4">
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <h3 className="truncate font-serif text-xl font-medium text-espresso">
                              {design.title}
                            </h3>
                            <p className="mt-0.5 text-xs text-warm-grey">
                              {design.productName} · {design.colorLabel}
                            </p>
                          </div>
                          <span className="shrink-0 text-sm font-semibold text-espresso">
                            {formatPriceINR(design.totalPrice)}
                          </span>
                        </div>
                        <div className="mt-4 flex items-center gap-2 border-t border-border pt-3">
                          <Link
                            href={`/design-studio?designId=${design.id}`}
                            className="inline-flex h-9 flex-1 items-center justify-center gap-1.5 rounded-sm bg-contrast px-3 text-xs font-medium text-ivory transition-colors hover:bg-espresso"
                          >
                            <PenTool className="h-3.5 w-3.5" aria-hidden="true" />
                            Edit in Studio
                          </Link>
                          <button
                            type="button"
                            onClick={() => {
                              deleteDesign(design.id);
                              showToast("Saved design deleted", "info");
                            }}
                            aria-label={`Delete ${design.title}`}
                            className="inline-flex h-9 w-9 items-center justify-center rounded-sm border border-border text-warm-grey transition-colors hover:border-espresso/40 hover:text-espresso"
                          >
                            <Trash2 className="h-4 w-4" aria-hidden="true" />
                          </button>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </div>

          <ul className="mt-12 grid grid-cols-1 gap-4 sm:grid-cols-2">
            {quickLinks.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  className="flex items-center justify-between gap-4 rounded-md border border-border bg-surface p-5 transition-colors hover:border-sand/60 hover:bg-soft/30"
                >
                  <span className="flex items-center gap-4">
                    <span className="flex h-10 w-10 items-center justify-center rounded-sm bg-soft/70 text-espresso">
                      <link.icon className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <span>
                      <span className="block font-medium text-espresso">{link.label}</span>
                      <span className="block text-xs text-warm-grey">{link.hint}</span>
                    </span>
                  </span>
                  <ChevronRight className="h-4 w-4 text-warm-grey" aria-hidden="true" />
                </Link>
              </li>
            ))}
          </ul>

          <p className="mt-10 rounded-sm border border-border bg-soft/40 px-5 py-4 text-sm text-warm-grey">
            Your profile, addresses, orders and saved designs are stored
            securely in your account. Wishlist and bag contents are kept in
            this browser.
          </p>
        </Container>
      </section>
    </>
  );
}
