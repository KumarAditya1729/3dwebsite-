"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Check } from "lucide-react";
import { SERVICES, ServiceItem } from "@/data/services";
import {
  LazyArchitecturalReveal,
  LazyBuildingExplorer,
  LazyInteriorExplorer,
  LazyXRExperience,
} from "./three/LazyScenes";

function ServiceDemoStage({ service }: { service: ServiceItem }) {
  if (service.sceneType === "massing") return <LazyBuildingExplorer />;
  if (service.sceneType === "reveal") return <LazyArchitecturalReveal />;
  if (service.sceneType === "interior" || service.sceneType === "material")
    return <LazyInteriorExplorer dark />;
  return <LazyXRExperience />;
}

export function ServicesExperience() {
  const [activeSlug, setActiveSlug] = useState<string>(SERVICES[0].slug);
  const activeService = SERVICES.find((s) => s.slug === activeSlug) ?? SERVICES[0];

  return (
    <div className="space-y-16">
      {/* Interactive 3D Discipline Stage */}
      <div className="border border-charcoal-900/15 bg-charcoal-900 p-6 text-stone-50 lg:p-10">
        <div className="mb-8 flex flex-col justify-between gap-4 border-b border-stone-50/15 pb-6 lg:flex-row lg:items-end">
          <div>
            <p className="font-mono-label text-bronze-400">Interactive Discipline Visualizer</p>
            <h2 className="mt-2 font-display text-3xl font-light md:text-4xl">
              {activeService.index} · {activeService.title}
            </h2>
          </div>

          <div
            className="flex flex-wrap gap-2"
            role="tablist"
            aria-label="Select service 3D demonstration"
          >
            {SERVICES.map((service) => {
              const selected = service.slug === activeSlug;
              return (
                <button
                  key={service.slug}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => setActiveSlug(service.slug)}
                  className={`border px-3 py-2 font-mono text-[10px] uppercase tracking-[0.14em] transition ${
                    selected
                      ? "border-bronze-500 bg-bronze-500 text-stone-50"
                      : "border-stone-50/20 text-stone-300 hover:border-bronze-400 hover:text-stone-50"
                  }`}
                >
                  {service.index} · {service.title.split(" ")[0]}
                </button>
              );
            })}
          </div>
        </div>

        <ServiceDemoStage service={activeService} />
      </div>

      {/* All Six Individually Designed Editorial Service Modules */}
      <div className="space-y-8">
        {SERVICES.map((service) => (
          <article
            key={service.slug}
            id={service.slug}
            data-reveal="fade-up"
            className="scroll-mt-28 grid grid-cols-1 gap-8 border border-charcoal-900/15 bg-stone-50 p-7 transition hover:border-bronze-500/60 md:p-10 lg:grid-cols-12"
          >
            <div className="lg:col-span-5">
              <div className="flex items-center gap-3 font-mono text-xs uppercase tracking-[0.18em]">
                <span className="text-bronze-500">{service.index}</span>
                <span className="h-px w-8 bg-charcoal-900/20" aria-hidden="true" />
                <span className="text-stone-600">{service.pricingNote}</span>
              </div>

              <h3 className="mt-4 font-display text-3xl font-normal tracking-tight text-charcoal-900 md:text-4xl">
                {service.title}
              </h3>
              <p className="mt-3 font-display text-xl italic text-bronze-500">{service.tagline}</p>

              <p className="mt-4 text-sm leading-relaxed text-stone-600">{service.description}</p>

              <div className="mt-6 flex flex-wrap gap-2">
                {service.applicability.map((tag) => (
                  <span
                    key={tag}
                    className="border border-charcoal-900/15 bg-stone-100 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.14em] text-charcoal-900"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>

            <div className="flex flex-col justify-between gap-6 border-t border-charcoal-900/12 pt-6 lg:col-span-7 lg:border-l lg:border-t-0 lg:pl-10 lg:pt-0">
              <div>
                <p className="font-mono-label text-bronze-500">Core Scope &amp; Deliverables</p>
                <ul className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {service.deliverables.map((item) => (
                    <li
                      key={item}
                      className="flex items-start gap-2.5 border border-charcoal-900/10 bg-stone-100/70 p-4 text-sm text-charcoal-900"
                    >
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-bronze-500" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-4 border-t border-charcoal-900/12 pt-5">
                <div className="text-xs text-stone-600">
                  <span className="block font-mono text-[10px] uppercase tracking-[0.16em] text-charcoal-900">
                    Consultation Location
                  </span>
                  {service.locationLabel}
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      setActiveSlug(service.slug);
                      window.scrollTo({ top: 180, behavior: "smooth" });
                    }}
                    className="border border-charcoal-900/20 px-4 py-3 font-mono text-[10px] uppercase tracking-[0.16em] text-charcoal-900 transition hover:border-bronze-500"
                  >
                    Inspect 3D Concept
                  </button>
                  <Link
                    href={`/contact?service=${service.slug}`}
                    className="inline-flex items-center gap-2 bg-charcoal-900 px-5 py-3 font-mono text-[10px] uppercase tracking-[0.16em] text-stone-50 transition hover:bg-bronze-500"
                  >
                    <span>Schedule a Consultation</span>
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
