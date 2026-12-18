"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { SERVICES } from "@/data/services";
import { LazyHomeServices3DStage } from "./three/LazyScenes";

export function HomeServicesShowcase() {
  const [activeIndex, setActiveIndex] = useState(0);
  const activeService = SERVICES[activeIndex] ?? SERVICES[0];

  return (
    <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
      {/* Live Morphing 3D Discipline Visualizer Stage */}
      <div className="lg:sticky lg:top-28 lg:col-span-5" data-reveal="fade-up">
        <LazyHomeServices3DStage activeService={activeService} />
      </div>

      {/* Six Services Interactive Grid */}
      <div
        className="grid grid-cols-1 gap-px bg-stone-50/12 md:grid-cols-2 lg:col-span-7"
        data-reveal-group
      >
        {SERVICES.map((service, idx) => {
          const isActive = idx === activeIndex;
          return (
            <Link
              key={service.slug}
              href={`/services#${service.slug}`}
              onMouseEnter={() => setActiveIndex(idx)}
              onFocus={() => setActiveIndex(idx)}
              data-reveal-item
              className={`group flex flex-col justify-between p-7 transition-colors duration-300 ${
                isActive
                  ? "bg-charcoal-800 ring-1 ring-inset ring-bronze-400/70"
                  : "bg-charcoal-900 hover:bg-charcoal-800"
              }`}
            >
              <div>
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs text-bronze-400">{service.index}</span>
                  <ArrowUpRight
                    className={`h-4 w-4 transition-transform duration-300 ${
                      isActive
                        ? "translate-x-0.5 -translate-y-0.5 text-bronze-400"
                        : "text-stone-400 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-bronze-400"
                    }`}
                  />
                </div>
                <h3
                  className={`mt-4 font-display text-2xl font-normal transition-colors md:text-[1.7rem] ${
                    isActive ? "text-bronze-400" : "text-stone-50 group-hover:text-bronze-400"
                  }`}
                >
                  {service.title}
                </h3>
                <p className="mt-2.5 text-sm leading-relaxed text-stone-300">{service.tagline}</p>
              </div>

              <div className="mt-7 flex items-center justify-between border-t border-stone-50/10 pt-4 font-mono text-[10px] uppercase tracking-[0.16em] text-stone-400">
                <span>{service.pricingNote}</span>
                <span className="text-bronze-400">
                  {isActive ? "3D Stage Active" : "View Scope"}
                </span>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
