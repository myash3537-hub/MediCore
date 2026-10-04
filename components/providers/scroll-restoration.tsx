"use client";

import { useEffect } from "react";
import { usePathname, useSearchParams } from "next/navigation";

const scrollKey = "srs-pharmacy-scroll";
const maxRestoreAge = 2 * 60 * 1000;

type SavedScroll = {
  path: string;
  top: number;
  savedAt: number;
};

export function saveScrollPosition() {
  if (typeof window === "undefined") {
    return;
  }

  const payload: SavedScroll = {
    path: window.location.pathname,
    top: window.scrollY,
    savedAt: Date.now()
  };

  window.sessionStorage.setItem(scrollKey, JSON.stringify(payload));
}

export function ScrollRestoration() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const search = searchParams.toString();

  useEffect(() => {
    const restore = () => {
      const raw = window.sessionStorage.getItem(scrollKey);
      if (!raw) {
        return;
      }

      try {
        const saved = JSON.parse(raw) as SavedScroll;
        const isFresh = Date.now() - saved.savedAt < maxRestoreAge;

        if (saved.path === window.location.pathname && isFresh) {
          window.scrollTo(0, saved.top);
        }
      } catch {
        // Ignore malformed session storage and let the browser keep its default scroll.
      } finally {
        window.sessionStorage.removeItem(scrollKey);
      }
    };

    const frame = window.requestAnimationFrame(() => {
      window.requestAnimationFrame(restore);
    });

    return () => window.cancelAnimationFrame(frame);
  }, [pathname, search]);

  useEffect(() => {
    document.addEventListener("submit", saveScrollPosition, true);
    window.addEventListener("beforeunload", saveScrollPosition);

    return () => {
      document.removeEventListener("submit", saveScrollPosition, true);
      window.removeEventListener("beforeunload", saveScrollPosition);
    };
  }, []);

  return null;
}
