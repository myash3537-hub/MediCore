"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname, useSearchParams } from "next/navigation";

import { saveScrollPosition } from "@/components/providers/scroll-restoration";

const showDelay = 220;
const safetyTimeout = 15000;

export function LoadingScreen() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const search = searchParams.toString();
  const [visible, setVisible] = useState(false);
  const showTimer = useRef<number | undefined>(undefined);
  const hideTimer = useRef<number | undefined>(undefined);

  useEffect(() => {
    const clearTimers = () => {
      window.clearTimeout(showTimer.current);
      window.clearTimeout(hideTimer.current);
    };

    const start = () => {
      clearTimers();
      showTimer.current = window.setTimeout(() => setVisible(true), showDelay);
      hideTimer.current = window.setTimeout(() => setVisible(false), safetyTimeout);
    };

    const onClick = (event: MouseEvent) => {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const target = event.target;
      if (!(target instanceof Element)) return;
      const link = target.closest("a[href]");
      if (!(link instanceof HTMLAnchorElement) || link.target || link.hasAttribute("download")) return;
      const next = new URL(link.href, window.location.href);
      if (next.origin !== window.location.origin) return;
      if (next.pathname === window.location.pathname && next.search === window.location.search && next.hash === window.location.hash) return;
      saveScrollPosition();
      start();
    };

    const onSubmit = (event: SubmitEvent) => {
      const form = event.target;
      if (!(form instanceof HTMLFormElement) || (form.method || "get").toLowerCase() === "get") return;
      saveScrollPosition();
      start();
    };

    document.addEventListener("click", onClick);
    document.addEventListener("submit", onSubmit, true);
    return () => {
      clearTimers();
      document.removeEventListener("click", onClick);
      document.removeEventListener("submit", onSubmit, true);
    };
  }, []);

  useEffect(() => {
    window.clearTimeout(showTimer.current);
    window.clearTimeout(hideTimer.current);
    setVisible(false);
  }, [pathname, search]);

  return (
    <div
      aria-live="polite"
      aria-busy={visible}
      className={`fixed inset-0 z-[100] grid place-items-center bg-slate-950/25 p-5 backdrop-blur-sm transition-opacity duration-300 ${visible ? "opacity-100" : "pointer-events-none opacity-0"}`}
      aria-hidden={!visible}
    >
      <div className="relative overflow-hidden rounded-[32px] border border-white/80 bg-white/95 px-10 py-9 text-center shadow-[0_30px_100px_rgba(8,18,31,0.28)]">
        <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-brand-400 via-brand-600 to-accent-500" />
        <div className="mx-auto grid h-16 w-16 place-items-center rounded-[22px] bg-gradient-to-br from-brand-500 to-accent-500 text-xl font-bold text-white shadow-lg shadow-brand-900/20">
          SR
        </div>
        <p className="mt-5 text-xs font-semibold uppercase tracking-[0.28em] text-brand-800">THE SR&apos;S PHARMACY</p>
        <p className="mt-2 font-display text-lg font-semibold text-slate-950">Preparing your workspace</p>
        <div className="mx-auto mt-5 h-1.5 w-44 overflow-hidden rounded-full bg-slate-100">
          <div className="loading-progress h-full rounded-full bg-gradient-to-r from-brand-500 to-accent-500" />
        </div>
        <span className="sr-only">Loading</span>
      </div>
    </div>
  );
}
