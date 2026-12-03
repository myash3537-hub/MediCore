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
      if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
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
      if (!(form instanceof HTMLFormElement) || form.getAttribute("method")?.toLowerCase() === "get") return;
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

  if (!visible) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      aria-busy="true"
      className="loading-backdrop fixed inset-0 z-[100] grid place-items-center overflow-hidden p-5"
    >
      <div className="loading-card relative w-full max-w-sm overflow-hidden rounded-[32px] border border-white/70 px-8 py-8 text-center sm:px-10">
        <div className="loading-card-glow pointer-events-none absolute inset-0" />
        <div className="relative mx-auto grid h-[86px] w-[86px] place-items-center">
          <span className="loading-orbit absolute inset-0 rounded-full border border-brand-500/25" />
          <span className="loading-orbit loading-orbit-delayed absolute inset-[7px] rounded-full border border-accent-500/25" />
          <span className="relative grid h-14 w-14 place-items-center rounded-[20px] bg-gradient-to-br from-brand-500 to-accent-600 text-lg font-bold tracking-wide text-white shadow-[0_12px_36px_rgba(21,128,82,0.34)]">
            SR
          </span>
        </div>
        <div className="relative mt-5 inline-flex items-center gap-2 rounded-full border border-brand-700/10 bg-white/55 px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.24em] text-brand-900">
          <span className="h-1.5 w-1.5 rounded-full bg-brand-500 shadow-[0_0_10px_rgba(32,166,99,0.8)]" />
          THE SR&apos;S PHARMACY
        </div>
        <p className="relative mt-4 font-display text-xl font-semibold tracking-tight text-slate-950">Getting things ready</p>
        <p className="relative mt-1 text-sm text-slate-600">Your pharmacy workspace is updating.</p>
        <div className="relative mx-auto mt-7 h-1.5 w-full max-w-[230px] overflow-hidden rounded-full bg-slate-900/10">
          <div className="loading-progress h-full w-[42%] rounded-full bg-gradient-to-r from-brand-500 via-brand-600 to-accent-500" />
        </div>
        <p className="relative mt-3 text-[10px] font-semibold uppercase tracking-[0.22em] text-slate-500">Please wait a moment</p>
      </div>
    </div>
  );
}
