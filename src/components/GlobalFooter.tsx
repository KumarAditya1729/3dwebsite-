"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowUpRight, Mail, MapPin, Phone } from "lucide-react";
import { SITE_INFO } from "@/data/site";
import { SERVICES } from "@/data/services";

export function GlobalFooter() {
  const pathname = usePathname();
  if (pathname === "/") return null;
  return (
    <footer className="border-t border-charcoal-900/15 bg-charcoal-900 text-stone-100">
      <div className="mx-auto max-w-[1440px] px-6 py-16 md:px-10 lg:py-20">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
          {/* Brand Column */}
          <div className="lg:col-span-4">
            <Link href="/" className="inline-flex items-center gap-3 text-stone-50">
              <span className="inline-flex h-9 w-9 items-center justify-center border border-stone-50/25 font-mono text-xs tracking-widest text-bronze-400">
                IA
              </span>
              <div>
                <span className="block font-display text-2xl tracking-wide">INCREDOO</span>
                <span className="block font-mono text-[10px] uppercase tracking-[0.22em] text-stone-400">
                  Architects Private Limited
                </span>
              </div>
            </Link>

            <p className="mt-6 max-w-sm text-sm leading-relaxed text-stone-300">
              {SITE_INFO.aboutSummary}
            </p>

            <div className="mt-6 border-l border-bronze-500/50 pl-4">
              <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-bronze-400">
                Demo Scope Notice
              </p>
              <p className="mt-1 text-xs leading-relaxed text-stone-400">
                High-fidelity interactive demo built strictly from verified public facts. Concept 3D
                models and demo enquiry forms are clearly marked.
              </p>
            </div>
          </div>

          {/* Navigation Column */}
          <div className="lg:col-span-2">
            <h3 className="font-mono-label text-bronze-400">Studio</h3>
            <ul className="mt-5 space-y-3 text-sm text-stone-300">
              {SITE_INFO.navigation.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="inline-flex items-center gap-1.5 transition hover:text-bronze-400"
                  >
                    <span>{item.label}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Services Column */}
          <div className="lg:col-span-3">
            <h3 className="font-mono-label text-bronze-400">Disciplines</h3>
            <ul className="mt-5 space-y-3 text-sm text-stone-300">
              {SERVICES.map((service) => (
                <li key={service.slug}>
                  <Link
                    href={`/services#${service.slug}`}
                    className="transition hover:text-bronze-400"
                  >
                    {service.title}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact Column */}
          <div className="lg:col-span-3">
            <h3 className="font-mono-label text-bronze-400">Contact & Office</h3>
            <div className="mt-5 space-y-4 text-sm text-stone-300">
              <div className="flex items-start gap-3">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-bronze-400" />
                <div>
                  <p>{SITE_INFO.location.address}</p>
                  <a
                    href={SITE_INFO.location.mapsUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-1.5 inline-flex items-center gap-1 font-mono text-[11px] uppercase tracking-[0.14em] text-bronze-400 hover:underline"
                  >
                    <span>Open Map</span>
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </a>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <Mail className="h-4 w-4 shrink-0 text-bronze-400" />
                <a
                  href={`mailto:${SITE_INFO.contact.email}`}
                  className="transition hover:text-bronze-400"
                >
                  {SITE_INFO.contact.email}
                </a>
              </div>

              <div className="space-y-1.5">
                {SITE_INFO.contact.phones.map((phone) => (
                  <div key={phone.label} className="flex items-center gap-3">
                    <Phone className="h-4 w-4 shrink-0 text-bronze-400" />
                    <a href={phone.href} className="transition hover:text-bronze-400">
                      {phone.label}
                    </a>
                  </div>
                ))}
              </div>

              <div className="border-t border-stone-50/10 pt-4 text-xs leading-relaxed text-stone-400">
                <span className="block font-mono text-[10px] uppercase tracking-[0.16em] text-stone-300">
                  Social Channels
                </span>
                Facebook · Instagram · YouTube (listed on the public site; direct profile URLs
                unconfirmed in source extraction).
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="mt-14 flex flex-col justify-between gap-4 border-t border-stone-50/15 pt-6 text-xs text-stone-400 sm:flex-row sm:items-center">
          <p>{SITE_INFO.copyright}. All client facts sourced from public profile.</p>
          <div className="flex items-center gap-6">
            <a
              href={SITE_INFO.sourceWebsite}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 hover:text-stone-200"
            >
              <span>Official Website</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </a>
            <Link href="/contact" className="text-bronze-400 hover:underline">
              Schedule a Consultation
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
