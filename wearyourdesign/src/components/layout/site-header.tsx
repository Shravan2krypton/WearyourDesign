"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Heart,
  Menu,
  Search,
  ShoppingBag,
  X,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useState, type ReactNode } from "react";

import { useCart } from "@/features/cart/cart-context";
import { useWishlist } from "@/features/wishlist/wishlist-context";
import { useAuth } from "@/features/auth/auth-context";
import { siteConfig } from "@/config/site";
import { cn } from "@/lib/utils";

function isActive(pathname: string, href: string): boolean {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}

function CountBadge({ count }: { count: number }) {
  if (count <= 0) return null;
  return (
    <span className="absolute -right-1.5 -top-1.5 flex h-4 min-w-4 items-center justify-center rounded-pill bg-sand px-1 text-[10px] font-semibold leading-none text-espresso">
      {count > 99 ? "99+" : count}
    </span>
  );
}

function IconLink({
  href,
  label,
  children,
}: {
  href: string;
  label: string;
  children: ReactNode;
}) {
  return (
    <Link
      href={href}
      aria-label={label}
      className="relative inline-flex h-10 w-10 items-center justify-center rounded-sm text-espresso transition-colors hover:bg-soft/60"
    >
      {children}
    </Link>
  );
}

export function SiteHeader() {
  const pathname = usePathname();
  const { count: cartCount } = useCart();
  const { count: wishlistCount } = useWishlist();
  const { user, hydrated } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMenuOpen(false);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => {
    document.body.style.overflow = menuOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [menuOpen]);

  return (
    <>
    <header
      className={cn(
        "sticky top-0 z-40 border-b transition-colors duration-300",
        scrolled || menuOpen
          ? "border-border bg-ivory/90 backdrop-blur-md"
          : "border-transparent bg-ivory",
      )}
    >
      <div className="mx-auto flex h-[var(--header-height)] w-full max-w-[1440px] items-center gap-4 px-4 sm:px-6 lg:px-10 xl:px-14">
        {/* Mobile menu button */}
        <button
          type="button"
          onClick={() => setMenuOpen((open) => !open)}
          aria-expanded={menuOpen}
          aria-controls="mobile-nav"
          aria-label={menuOpen ? "Close menu" : "Open menu"}
          className="inline-flex h-10 w-10 items-center justify-center rounded-sm text-espresso transition-colors hover:bg-soft/60 lg:hidden"
        >
          {menuOpen ? (
            <X className="h-5 w-5" aria-hidden="true" />
          ) : (
            <Menu className="h-5 w-5" aria-hidden="true" />
          )}
        </button>

        {/* Wordmark */}
        <Link
          href="/"
          className="flex items-baseline gap-1.5 whitespace-nowrap"
          aria-label={`${siteConfig.name} — home`}
        >
          <span className="font-serif text-2xl font-semibold tracking-tight text-espresso">
            {siteConfig.shortName}
          </span>
          <span className="hidden text-[10px] font-medium uppercase tracking-[0.22em] text-warm-grey sm:inline">
            {siteConfig.name.replace("WearYourDesign", "Wear Your Design")}
          </span>
        </Link>

        {/* Desktop navigation */}
        <nav aria-label="Primary" className="ml-6 hidden flex-1 items-center gap-1 lg:flex">
          {siteConfig.primaryNav.map((item) => {
            const active = isActive(pathname, item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "relative rounded-sm px-3.5 py-2 text-[13px] font-medium tracking-wide transition-colors",
                  active
                    ? "text-espresso"
                    : "text-warm-grey hover:text-espresso",
                )}
              >
                {item.label}
                <span
                  aria-hidden="true"
                  className={cn(
                    "absolute inset-x-3.5 -bottom-[13px] h-0.5 bg-sand transition-transform duration-300",
                    active ? "scale-x-100" : "scale-x-0",
                  )}
                />
              </Link>
            );
          })}
        </nav>

        {/* Utility icons */}
        <div className="ml-auto flex items-center gap-0.5 lg:ml-0">
          <IconLink href="/search" label="Search">
            <Search className="h-[18px] w-[18px]" aria-hidden="true" />
          </IconLink>
          <IconLink href="/wishlist" label={`Wishlist, ${wishlistCount} items`}>
            <Heart className="h-[18px] w-[18px]" aria-hidden="true" />
            <CountBadge count={wishlistCount} />
          </IconLink>
          <IconLink href="/cart" label={`Shopping bag, ${cartCount} items`}>
            <ShoppingBag className="h-[18px] w-[18px]" aria-hidden="true" />
            <CountBadge count={cartCount} />
          </IconLink>
          {hydrated && user ? (
            <Link
              href="/profile"
              aria-label={`Account — ${user.name}`}
              className="ml-1 inline-flex h-9 items-center gap-1.5 rounded-sm px-2.5 text-espresso transition-colors hover:bg-soft/60"
            >
              {user.image ? (
                // eslint-disable-next-line @next/next/no-img-element -- Google avatar URL is remote and small
                <img
                  src={user.image}
                  alt=""
                  className="h-7 w-7 rounded-full object-cover"
                />
              ) : (
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-contrast text-[11px] font-semibold text-ivory">
                  {user.name.charAt(0).toUpperCase()}
                </span>
              )}
              <span className="hidden max-w-24 truncate text-xs font-medium xl:inline">
                {user.name.split(" ")[0]}
              </span>
            </Link>
          ) : hydrated ? (
            <Link
              href="/login"
              className="ml-1 inline-flex h-10 items-center rounded-sm px-3.5 text-[13px] font-medium text-espresso transition-colors hover:bg-soft/60"
            >
              Sign in
            </Link>
          ) : null}
        </div>
      </div>
    </header>

      {/* Mobile drawer — rendered outside <header> so backdrop-blur on the
          header cannot trap these fixed-position elements. */}
      <AnimatePresence>
        {menuOpen ? (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="fixed inset-x-0 bottom-0 top-[var(--header-height)] z-30 bg-contrast/40 lg:hidden"
              onClick={() => setMenuOpen(false)}
              aria-hidden="true"
            />
            <motion.nav
              id="mobile-nav"
              aria-label="Mobile"
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
              className="fixed bottom-0 left-0 top-[var(--header-height)] z-40 flex w-80 max-w-[85vw] flex-col border-r border-border bg-ivory lg:hidden"
            >
              <ul className="flex flex-col gap-1 px-4">
                {siteConfig.primaryNav.map((item, index) => {
                  const active = isActive(pathname, item.href);
                  return (
                    <motion.li
                      key={item.href}
                      initial={{ opacity: 0, x: -12 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.05 + index * 0.04 }}
                    >
                      <Link
                        href={item.href}
                        aria-current={active ? "page" : undefined}
                        className={cn(
                          "block rounded-sm px-4 py-3 font-serif text-2xl font-medium transition-colors",
                          active ? "bg-soft/70 text-espresso" : "text-espresso hover:bg-soft/50",
                        )}
                      >
                        {item.label}
                      </Link>
                    </motion.li>
                  );
                })}
              </ul>
              <div className="mt-auto border-t border-border px-6 py-6">
                <p className="wyd-eyebrow">{siteConfig.tagline}</p>
              </div>
            </motion.nav>
          </>
        ) : null}
      </AnimatePresence>
    </>
  );
}
