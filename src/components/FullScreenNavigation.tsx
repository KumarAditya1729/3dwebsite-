"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowUpRight, Mail, MapPin, Phone, X } from "lucide-react";
import { SITE_INFO } from "@/data/site";

interface FullScreenNavigationProps {
  open: boolean;
  onClose: () => void;
}

const ROUTE_DESCRIPTIONS: Record<string, string> = {
  "/showroom": "5-story interactive residential tower, concierge lobby & smart-home apartment walkthrough",
  "/architecture": "2D planning, 3D elevation & residential typologies",
  "/interiors": "Material palettes, lighting studies & spatial interiors",
  "/xr-vr": "Interactive 360° VR walkthrough concept studio",
  "/projects": "All 12 verified client developments & masterplan",
  "/services": "Six integrated architectural & visualization disciplines",
  "/about": "Jabalpur studio, pan-India reach & capabilities",
  "/journal": "Editorial articles on VR & residential architecture",
  "/contact": "Consultation brief, Napier Town address & direct channels",
};

export function FullScreenNavigation({ open, onClose }: FullScreenNavigationProps) {
  const pathname = usePathname();
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const [hoveredHref, setHoveredHref] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    closeBtnRef.current?.focus();
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", handleKey);
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Full-screen architectural navigation"
      className="fixed inset-0 z-50 flex flex-col justify-between bg-charcoal-900 text-stone-50 bg-arch-grid-dark overflow-y-auto"
    >
      {/* Decorative architectural linework SVG */}
      <svg
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 h-full w-full opacity-[0.09]"
        viewBox="0 0 1440 900"
        preserveAspectRatio="none"
      >
        <line x1="120" y1="0" x2="120" y2="900" stroke="#FAF8F4" strokeWidth="1" />
        <line x1="920" y1="0" x2="920" y2="900" stroke="#FAF8F4" strokeWidth="1" />
        <line x1="0" y1="180" x2="1440" y2="180" stroke="#FAF8F4" strokeWidth="1" />
        <line x1="0" y1="740" x2="1440" y2="740" stroke="#FAF8F4" strokeWidth="1" />
        <rect x="920" y="180" width="400" height="560" fill="none" stroke="#B8976F" strokeWidth="1" />
        <circle cx="1120" cy="460" r="160" fill="none" stroke="#FAF8F4" strokeWidth="0.75" />
      </svg>

      {/* Top Bar */}
      <div className="relative z-10 mx-auto flex w-full max-w-[1440px] items-center justify-between px-6 py-6 md:px-12">
        <Link
          href="/"
          onClick={onClose}
          className="flex items-center gap-3 text-stone-50 focus-visible:outline-bronze-400"
        >
          <span className="inline-flex h-8 w-8 items-center justify-center border border-stone-50/30 font-mono text-xs tracking-widest text-bronze-400">
            IA
          </span>
          <div>
            <span className="block font-display text-xl tracking-wide">INCREDOO</span>
            <span className="block font-mono text-[10px] uppercase tracking-[0.22em] text-stone-400">
              Architects Pvt. Ltd.
            </span>
          </div>
        </Link>

        <button
          ref={closeBtnRef}
          type="button"
          onClick={onClose}
          aria-label="Close navigation menu"
          className="inline-flex items-center gap-2 border border-stone-50/25 px-4 py-2 font-mono text-xs uppercase tracking-[0.18em] text-stone-50 transition hover:border-bronze-400 hover:text-bronze-400"
        >
          <span>Close</span>
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* Main Editorial Navigation Grid */}
      <div className="relative z-10 mx-auto grid w-full max-w-[1440px] flex-1 grid-cols-1 gap-12 px-6 py-8 md:px-12 lg:grid-cols-12 lg:items-center">
        <nav aria-label="Primary site directory" className="lg:col-span-7">
          <p className="mb-6 font-mono-label text-bronze-400">Spatial Index — 01 to 09</p>
          <ul className="divide-y divide-stone-50/10 border-y border-stone-50/10">
            {SITE_INFO.navigation.map((item, idx) => {
              const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    onClick={onClose}
                    onMouseEnter={() => setHoveredHref(item.href)}
                    onFocus={() => setHoveredHref(item.href)}
                    className={`group flex items-baseline justify-between py-3.5 md:py-4 transition-colors ${
                      active ? "text-bronze-400" : "text-stone-50 hover:text-bronze-400"
                    }`}
                  >
                    <span className="flex items-baseline gap-5">
                      <span className="font-mono text-xs text-stone-400">
                        {String(idx + 1).padStart(2, "0")}
                      </span>
                      <span className="font-display text-3xl font-light tracking-tight md:text-5xl">
                        {item.label}
                      </span>
                    </span>
                    <ArrowUpRight className="h-5 w-5 opacity-40 transition-transform duration-300 group-hover:translate-x-1 group-hover:-translate-y-1 group-hover:opacity-100" />
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        {/* Right Architectural Context Panel */}
        <div className="flex flex-col justify-between gap-8 border-t border-stone-50/15 pt-8 lg:col-span-5 lg:border-l lg:border-t-0 lg:pl-12 lg:pt-0">
          <div>
            <p className="font-mono-label text-stone-400">Selected Destination</p>
            <p className="mt-3 font-display text-2xl font-light text-stone-50 md:text-3xl">
              {ROUTE_DESCRIPTIONS[hoveredHref ?? pathname] ||
                "360-degree Single Point of Contact for the built environment."}
            </p>
            <div className="mt-6">
              <Link
                href="/contact"
                onClick={onClose}
                className="inline-flex items-center gap-3 bg-bronze-500 px-6 py-3.5 font-mono text-xs uppercase tracking-[0.18em] text-stone-50 transition hover:bg-bronze-400"
              >
                <span>Schedule a Consultation</span>
                <ArrowUpRight className="h-4 w-4" />
              </Link>
            </div>
          </div>

          <div className="space-y-4 border-t border-stone-50/15 pt-6 text-sm text-stone-300">
            <p className="font-mono-label text-bronze-400">Studio Coordinates</p>
            <div className="flex items-start gap-3">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-bronze-400" />
              <div>
                <p>{SITE_INFO.location.address}</p>
                <p className="mt-1 text-xs text-stone-400">{SITE_INFO.location.reach}</p>
              </div>
            </div>
            <div className="flex flex-wrap gap-6 pt-1">
              <a
                href={`mailto:${SITE_INFO.contact.email}`}
                className="inline-flex items-center gap-2 hover:text-bronze-400"
              >
                <Mail className="h-4 w-4 text-bronze-400" />
                <span>{SITE_INFO.contact.email}</span>
              </a>
              {SITE_INFO.contact.phones.map((phone) => (
                <a
                  key={phone.label}
                  href={phone.href}
                  className="inline-flex items-center gap-2 hover:text-bronze-400"
                >
                  <Phone className="h-4 w-4 text-bronze-400" />
                  <span>{phone.label}</span>
                </a>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Legal Line */}
      <div className="relative z-10 mx-auto flex w-full max-w-[1440px] flex-wrap items-center justify-between gap-4 border-t border-stone-50/10 px-6 py-5 text-xs text-stone-400 md:px-12">
        <span>{SITE_INFO.copyright}</span>
        <span>Demo Experience · Client-verified facts</span>
      </div>
    </div>
  );
}
