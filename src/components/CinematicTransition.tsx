"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";

export function CinematicTransition({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [scrollProgress, setScrollProgress] = useState(0);

  useEffect(() => {
    if (pathname === "/") return;
    const onScroll = () => {
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      setScrollProgress(docHeight > 0 ? Math.min(1, Math.max(0, window.scrollY / docHeight)) : 0);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [pathname]);

  if (pathname === "/") {
    return <div className="flex-1">{children}</div>;
  }

  return (
    <>
      {/* Subtle architectural elevation hairline */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 top-0 z-50 h-[2px] bg-transparent"
      >
        <div
          className="h-full bg-bronze-500 transition-[width] duration-150 ease-out"
          style={{ width: `${Math.round(scrollProgress * 100)}%` }}
        />
      </div>

      <div key={pathname} className="flex-1 bg-stone-50 text-charcoal-900 animate-[fadeIn_0.35s_ease-out]">
        {children}
      </div>
    </>
  );
}

export function IntroCurtain() {
  const pathname = usePathname();
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    if (pathname === "/") return;
    try {
      const seen = sessionStorage.getItem("incredoo_intro_seen");
      if (seen) {
        const id = window.requestAnimationFrame(() => setDismissed(true));
        return () => window.cancelAnimationFrame(id);
      }
      const timer = window.setTimeout(() => {
        setDismissed(true);
        sessionStorage.setItem("incredoo_intro_seen", "1");
      }, 1150);
      return () => window.clearTimeout(timer);
    } catch {
      const id = window.requestAnimationFrame(() => setDismissed(true));
      return () => window.cancelAnimationFrame(id);
    }
  }, [pathname]);

  if (pathname === "/" || dismissed) return null;

  return (
    <div
      role="status"
      aria-label="Loading Incredoo Architects experience"
      className="fixed inset-0 z-[60] flex flex-col items-center justify-between bg-charcoal-900 px-6 py-10 text-stone-50"
    >
      <div className="flex w-full max-w-[1440px] items-center justify-between font-mono text-[11px] uppercase tracking-[0.2em] text-stone-400">
        <span>Incredoo Architects Pvt. Ltd.</span>
        <button
          type="button"
          onClick={() => {
            setDismissed(true);
            try {
              sessionStorage.setItem("incredoo_intro_seen", "1");
            } catch {
              // ignore
            }
          }}
          className="border border-stone-50/25 px-3 py-1.5 text-stone-100 transition hover:border-bronze-400 hover:text-bronze-400"
        >
          Skip Intro
        </button>
      </div>

      <div className="text-center">
        <p className="font-mono text-[11px] uppercase tracking-[0.28em] text-bronze-400">
          Jabalpur · Across India
        </p>
        <h2 className="mt-3 font-display text-4xl font-light tracking-wide text-stone-50 md:text-6xl">
          INCREDOO
        </h2>
        <div className="mx-auto mt-5 h-px w-40 overflow-hidden bg-stone-50/20">
          <div className="h-full w-full origin-left animate-[pulse_1s_ease-in-out_infinite] bg-bronze-400" />
        </div>
      </div>

      <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-stone-400">
        360° Single Point of Contact
      </p>
    </div>
  );
}
