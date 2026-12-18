import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Headset } from "lucide-react";
import { XR_APPLICATIONS } from "@/data/interiors";
import { getProjectBySlug } from "@/data/projects";
import { SERVICES } from "@/data/services";
import {
  LazyPageSpatialBackdrop,
  LazyXRExperience,
} from "@/components/three/LazyScenes";
import { TiltCard } from "@/components/TiltCard";
import { ConsultationCTA } from "@/components/EditorialCards";

export const metadata: Metadata = {
  title: "XR & VR",
  description:
    "Incredoo’s Virtual Reality — Experience highrises, interiors, townships, commercial, and hospitality environments in immersive 360° VR.",
};

export default function XRVrPage() {
  const vrService = SERVICES.find((s) => s.slug === "360-vr-architectural-tours")!;

  return (
    <div className="bg-charcoal-900 pt-24 text-stone-50">
      {/* Dark Obsidian Immersive Header with 3D Portal Backdrop */}
      <section className="relative overflow-hidden border-b border-stone-50/12 py-16 md:py-24">
        <LazyPageSpatialBackdrop motif="portal" theme="obsidian" />
        <div className="relative z-10 mx-auto max-w-[1440px] px-6 md:px-10">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-8" data-reveal="fade-up">
              <div className="inline-flex items-center gap-2 font-mono-label text-bronze-400">
                <Headset className="h-3.5 w-3.5" />
                <span>Incredoo’s Virtual Reality</span>
              </div>
              <h1 className="mt-4 font-display text-5xl font-light leading-[1.02] tracking-tight md:text-6xl lg:text-7xl">
                Experience your properties in a more immersive and interactive way than ever
                before.
              </h1>
            </div>

            <div className="lg:col-span-4" data-reveal="fade-up" data-reveal-delay="0.12">
              <p className="text-base leading-relaxed text-stone-300">{vrService.description}</p>
              <Link
                href="/contact?service=360-vr-architectural-tours"
                className="mt-6 inline-flex items-center gap-2 bg-bronze-500 px-5 py-3.5 font-mono text-xs uppercase tracking-[0.16em] text-stone-50 transition hover:bg-bronze-400"
              >
                <span>Book a 360 VR Consultation</span>
                <ArrowUpRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Interactive 360° VR Concept Walkthrough */}
      <section className="border-b border-stone-50/12 bg-charcoal-800 py-16 md:py-24">
        <div className="mx-auto max-w-[1440px] px-6 md:px-10" data-reveal="fade-up">
          <LazyXRExperience />
        </div>
      </section>

      {/* Five Application Categories from the Source Scrape */}
      <section className="py-20 md:py-28">
        <div className="mx-auto max-w-[1440px] px-6 md:px-10">
          <div
            className="mb-12 flex flex-col justify-between gap-4 border-b border-stone-50/12 pb-6 md:flex-row md:items-end"
            data-reveal="fade-up"
          >
            <div>
              <p className="font-mono-label text-bronze-400">Application Categories</p>
              <h2 className="mt-2 font-display text-4xl font-light md:text-5xl">
                Real-Scale Visualization Across Five Typologies
              </h2>
            </div>
            <p className="max-w-md text-xs text-stone-400">
              Categories stated on Incredoo’s public XR &amp; VR page, paired with representative
              projects from the verified catalogue.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-6" data-reveal-group>
            {XR_APPLICATIONS.map((app, idx) => {
              const rep = getProjectBySlug(app.representativeProjectSlug);
              const spanClass =
                idx === 0
                  ? "md:col-span-2 lg:col-span-3"
                  : idx === 1
                    ? "lg:col-span-3"
                    : "lg:col-span-2";
              return (
                <TiltCard
                  key={app.id}
                  data-reveal-item
                  maxTilt={3.8}
                  sheenOpacity={0.18}
                  className={`group flex flex-col justify-between border border-stone-50/15 bg-charcoal-800/55 ${spanClass}`}
                >
                  <article className="flex h-full flex-col justify-between">
                    <div>
                      {rep && (
                        <div className="relative aspect-[16/10] overflow-hidden bg-charcoal-900">
                          <Image
                            src={rep.image}
                            alt={`${app.title} representative project — ${rep.title}`}
                            width={rep.width}
                            height={rep.height}
                            className="h-full w-full object-cover opacity-85 transition-transform duration-700 group-hover:scale-105"
                          />
                          <span className="absolute left-3 top-3 bg-charcoal-900/80 px-2.5 py-1 font-mono text-[9px] uppercase tracking-[0.16em] text-bronze-400">
                            0{idx + 1} · {app.title}
                          </span>
                        </div>
                      )}
                      <div className="p-6">
                        <h3 className="font-display text-3xl font-normal text-stone-50">
                          {app.title}
                        </h3>
                        <p className="mt-2 text-sm leading-relaxed text-stone-300">{app.summary}</p>
                      </div>
                    </div>

                    {rep && (
                      <div className="border-t border-stone-50/10 px-6 py-4">
                        <Link
                          href={`/projects/${rep.slug}`}
                          className="inline-flex items-center justify-between w-full font-mono text-[11px] uppercase tracking-[0.16em] text-bronze-400 hover:underline"
                        >
                          <span>Reference: {rep.title}</span>
                          <ArrowUpRight className="h-4 w-4" />
                        </Link>
                      </div>
                    )}
                  </article>
                </TiltCard>
              );
            })}
          </div>
        </div>
      </section>

      <ConsultationCTA
        dark
        eyebrow="360 VR Architectural Tours"
        title="Schedule a 360° VR Project Presentation"
        description="Explore proposed residential, commercial, or hospitality spaces via VR headsets or mobile devices through the Incredoo Architects’ VR Design Suite."
        primaryLabel="Request VR Presentation"
        primaryHref="/contact?service=360-vr-architectural-tours"
      />
    </div>
  );
}
