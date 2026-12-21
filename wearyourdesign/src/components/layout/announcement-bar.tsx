"use client";

import Link from "next/link";
import { X } from "lucide-react";
import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";

import { siteConfig } from "@/config/site";

/**
 * Dismissible promotional bar. Height token (--announcement-height) in
 * globals.css keeps the sticky header offset correct.
 */
export function AnnouncementBar() {
  const [visible, setVisible] = useState(true);
  const { announcement } = siteConfig;

  return (
    <AnimatePresence initial={false}>
      {visible ? (
        <motion.div
          initial={{ height: "var(--announcement-height)", opacity: 1 }}
          exit={{ height: 0, opacity: 0 }}
          transition={{ duration: 0.25, ease: "easeInOut" }}
          className="relative overflow-hidden bg-contrast text-ivory"
        >
          <div className="flex h-[var(--announcement-height)] items-center justify-center gap-3 px-10 text-center text-xs sm:text-sm">
            <p className="leading-snug">
              {announcement.text}
              {announcement.href ? (
                <>
                  {" "}
                  <Link
                    href={announcement.href}
                    className="font-semibold underline underline-offset-4 hover:text-sand"
                  >
                    {announcement.linkLabel}
                  </Link>
                </>
              ) : null}
            </p>
            <button
              type="button"
              onClick={() => setVisible(false)}
              aria-label="Dismiss announcement"
              className="absolute right-2 inline-flex h-7 w-7 items-center justify-center rounded-sm text-ivory/70 transition-colors hover:bg-ivory/10 hover:text-ivory"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
