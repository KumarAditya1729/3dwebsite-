"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, ArrowUpRight } from "lucide-react";
import { SITE_INFO } from "@/data/site";
import { FullScreenNavigation } from "./FullScreenNavigation";

export function GlobalNavigation() {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [inHome3DWorld, setInHome3DWorld] = useState(true);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 40);
      if (pathname === "/" || pathname === "/showroom") {
        setInHome3DWorld(window.scrollY < (pathname === "/showroom" ? 999999 : window.innerHeight * 0.85));
      } else {
        setInHome3DWorld(false);
      }
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [pathname]);

  const useDarkTheme =
    ((pathname === "/" || pathname === "/showroom") && inHome3DWorld) ||
    (!scrolled && pathname === "/xr-vr");

  if (pathname === "/") return null;

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-40 transition-all duration-300 ${
          pathname === "/showroom"
            ? "border-b border-stone-50/12 bg-[#111317]/92 text-stone-50 backdrop-blur-md"
            : useDarkTheme
              ? scrolled
                ? "border-b border-stone-50/12 bg-charcoal-900/78 text-stone-50 backdrop-blur-md"
                : "bg-gradient-to-b from-charcoal-900/75 to-transparent text-stone-50"
              : "border-b border-charcoal-900/10 bg-stone-50/92 text-charcoal-900 backdrop-blur-md"
        }`}
      >
        <div className="mx-auto flex max-w-[1440px] items-center justify-between px-5 py-3.5 md:px-10">
          {/* Wordmark */}
          <Link
            href="/"
            className="group flex items-center gap-3"
            aria-label="Incredoo Architects Home"
          >
            <svg
              aria-hidden="true"
              viewBox="0 0 32 32"
              className={`h-8 w-8 transition-colors ${
                useDarkTheme ? "text-bronze-400" : "text-charcoal-900"
              }`}
              fill="none"
            >
              <rect
                x="2"
                y="2"
                width="28"
                height="28"
                stroke="currentColor"
                strokeWidth="1.25"
              />
              <path d="M10 24V8h4v16M18 24V13l6-5v16" stroke="currentColor" strokeWidth="1.25" />
            </svg>
            <div className="leading-none">
              <span className="block font-display text-lg font-medium tracking-[0.08em] md:text-xl">
                INCREDOO
              </span>
              <span
                className={`block font-mono text-[9px] uppercase tracking-[0.24em] ${
                  useDarkTheme ? "text-stone-300" : "text-stone-600"
                }`}
              >
                Architects
              </span>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <nav aria-label="Primary navigation" className="hidden items-center gap-6 xl:flex">
            {SITE_INFO.navigation.slice(0, 7).map((item) => {
              const active =
                pathname === item.href || pathname.startsWith(`${item.href}/`);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`relative py-1 font-mono text-[11px] uppercase tracking-[0.16em] transition-colors ${
                    active
                      ? useDarkTheme
                        ? "text-bronze-400"
                        : "text-bronze-500"
                      : useDarkTheme
                        ? "text-stone-200 hover:text-stone-50"
                        : "text-charcoal-900/75 hover:text-charcoal-900"
                  }`}
                >
                  {item.label}
                  {active && (
                    <span
                      aria-hidden="true"
                      className={`absolute inset-x-0 -bottom-0.5 h-px ${
                        useDarkTheme ? "bg-bronze-400" : "bg-bronze-500"
                      }`}
                    />
                  )}
                </Link>
              );
            })}
          </nav>

          {/* Actions */}
          <div className="flex items-center gap-3">
            <Link
              href="/contact"
              className={`hidden sm:inline-flex items-center gap-2 px-4 py-2.5 font-mono text-[11px] uppercase tracking-[0.16em] transition ${
                useDarkTheme
                  ? "border border-stone-50/35 bg-charcoal-900/40 text-stone-50 hover:border-bronze-400 hover:bg-bronze-500"
                  : "bg-charcoal-900 text-stone-50 hover:bg-bronze-500"
              }`}
            >
              <span>Schedule a Consultation</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>

            <button
              type="button"
              onClick={() => setMenuOpen(true)}
              aria-label="Open architectural navigation index"
              aria-expanded={menuOpen}
              className={`inline-flex items-center gap-2 border px-3.5 py-2.5 font-mono text-[11px] uppercase tracking-[0.16em] transition ${
                useDarkTheme
                  ? "border-stone-50/30 text-stone-50 hover:border-bronze-400"
                  : "border-charcoal-900/20 text-charcoal-900 hover:border-charcoal-900"
              }`}
            >
              <Menu className="h-4 w-4" />
              <span className="hidden md:inline">Index</span>
            </button>
          </div>
        </div>
      </header>

      <FullScreenNavigation open={menuOpen} onClose={() => setMenuOpen(false)} />
    </>
  );
}
