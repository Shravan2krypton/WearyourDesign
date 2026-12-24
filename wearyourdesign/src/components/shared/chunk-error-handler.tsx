"use client";

import { useEffect } from "react";

/**
 * Recovers from stale-chunk failures after a redeploy. When a dynamically
 * imported chunk 404s (Webpack ChunkLoadError / "Loading chunk failed"),
 * the old build's HTML can reference hashed assets that no longer exist.
 * A single guarded reload fetches the fresh build; the sessionStorage flag
 * prevents reload loops if the failure is persistent.
 */
export function ChunkErrorHandler() {
  useEffect(() => {
    const KEY = "wyd-chunk-reload";
    const isChunkError = (msg: string) =>
      /ChunkLoadError|Loading chunk|Failed to fetch dynamically imported|error loading dynamically imported/i.test(
        msg,
      );

    const recover = (message: string) => {
      if (!isChunkError(message)) return;
      try {
        if (sessionStorage.getItem(KEY)) return;
        sessionStorage.setItem(KEY, "1");
      } catch {
        return;
      }
      // Hard reload bypasses the stale module graph entirely.
      window.location.reload();
    };

    const onError = (event: ErrorEvent) => {
      recover(event.message ?? String(event.error ?? ""));
    };
    const onRejection = (event: PromiseRejectionEvent) => {
      const reason = event.reason;
      recover(reason instanceof Error ? reason.message : String(reason ?? ""));
    };

    window.addEventListener("error", onError);
    window.addEventListener("unhandledrejection", onRejection);
    return () => {
      window.removeEventListener("error", onError);
      window.removeEventListener("unhandledrejection", onRejection);
    };
  }, []);

  return null;
}
