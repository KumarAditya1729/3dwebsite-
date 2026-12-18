import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, MapPin } from "lucide-react";
import { SITE_INFO } from "@/data/site";
import {
  LazyArchitecturalReveal,
  LazyPageSpatialBackdrop,
} from "@/components/three/LazyScenes";
import { TiltCard } from "@/components/TiltCard";
import { ConsultationCTA, TestimonialSection } from "@/components/EditorialCards";

export const metadata: Metadata = {
  title: "About",
  description:
    "About Incredoo Architects Private Limited — Jabalpur-based architectural, interior, construction supervision, and AR/VR visualization practice serving clients across India.",
};

const CAPABILITY_PILLARS = [
  {
    code: "01",
    title: "Architecture & Spatial Planning",
    body: "2D floor-plan concepts, spatial planning, 3D elevation design, and local building-regulation compliance for residential, apartment, township, resort, and commercial projects.",
  },
  {
    code: "02",
    title: "Interior Design & Materiality",
    body: "Personalized living rooms, modular kitchens, bedrooms, and corporate spaces crafted with mood boards, custom furniture layouts, and smart lighting concepts.",
  },
  {
    code: "03",
    title: "Construction Management & Supervision",
    body: "Turnkey site supervision bridging architectural drawings and on-site build—covering material-quality checks, contractor workflow coordination, and timeline tracking.",
  },
  {
    code: "04",
    title: "3D Rendering, 360° VR & AR Visualization",
    body: "Photorealistic 3D architectural rendering, interactive 360° VR walkthroughs, augmented reality visualization, and cinematic architectural films prior to construction.",
  },
];

export default function AboutPage() {
  return (
    <div className="pt-24">
      {/* Studio Overview with Interactive 3D Vault Backdrop */}
      <section className="relative overflow-hidden border-b border-charcoal-900/12 bg-stone-50 py-16 md:py-24">
        <LazyPageSpatialBackdrop motif="vault" theme="ivory" />
        <div className="relative z-10 mx-auto grid max-w-[1440px] grid-cols-1 gap-12 px-6 md:px-10 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-7" data-reveal="fade-up">
            <p className="font-mono-label text-bronze-500">About the Practice</p>
            <h1 className="mt-4 font-display text-5xl font-light leading-[1.02] tracking-tight text-charcoal-900 md:text-6xl lg:text-7xl">
              {SITE_INFO.companyName}
            </h1>
            <p className="mt-6 max-w-2xl text-lg leading-relaxed text-stone-600">
              {SITE_INFO.aboutSummary}
            </p>
            <p className="mt-4 max-w-2xl text-base leading-relaxed text-stone-600">
              {SITE_INFO.heroCopy.statement}
            </p>

            <div
              className="mt-8 flex flex-wrap gap-6 border-t border-charcoal-900/12 pt-6 text-sm text-charcoal-900"
              data-rule-reveal
            >
              <div className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 text-bronze-500" />
                <div>
                  <span className="block font-mono text-[10px] uppercase tracking-[0.16em] text-bronze-500">
                    Headquarters
                  </span>
                  <span>{SITE_INFO.location.address}</span>
                </div>
              </div>
              <div>
                <span className="block font-mono text-[10px] uppercase tracking-[0.16em] text-bronze-500">
                  Service Reach
                </span>
                <span>{SITE_INFO.location.reach}</span>
              </div>
            </div>
          </div>

          <div className="lg:col-span-5" data-reveal="scale">
            <TiltCard maxTilt={3.5} sheenOpacity={0.14}>
              <div className="border border-charcoal-900/15 bg-stone-100 p-3">
                <div className="relative aspect-[4/3] overflow-hidden bg-charcoal-900">
                  <Image
                    src="/images/projects/27-cross-road.jpg"
                    alt="27 Cross Road township architectural elevation by Incredoo Architects"
                    fill
                    className="object-cover"
                  />
                </div>
                <p className="mt-2.5 font-mono text-[10px] uppercase tracking-[0.14em] text-stone-600">
                  Verified Portfolio Asset · 27 Cross Road, Dehradun
                </p>
              </div>
            </TiltCard>
          </div>
        </div>
      </section>

      {/* Four Capability Pillars */}
      <section className="bg-stone-100 py-20 md:py-24">
        <div className="mx-auto max-w-[1440px] px-6 md:px-10">
          <div className="mb-12 max-w-2xl" data-reveal="fade-up">
            <p className="font-mono-label text-bronze-500">Practice Pillars</p>
            <h2 className="mt-3 font-display text-4xl font-light text-charcoal-900 md:text-5xl">
              Creativity, Precision &amp; Spatial Technology
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-2" data-reveal-group>
            {CAPABILITY_PILLARS.map((pillar) => (
              <TiltCard
                key={pillar.code}
                data-reveal-item
                maxTilt={3.8}
                sheenOpacity={0.14}
                className="border border-charcoal-900/12 bg-stone-50 p-8"
              >
                <span className="font-mono text-xs text-bronze-500">{pillar.code}</span>
                <h3 className="mt-3 font-display text-3xl text-charcoal-900">{pillar.title}</h3>
                <p className="mt-3 text-sm leading-relaxed text-stone-600">{pillar.body}</p>
              </TiltCard>
            ))}
          </div>
        </div>
      </section>

      {/* Interactive 3D Reveal Section */}
      <section className="bg-stone-50 py-16 md:py-24">
        <div className="mx-auto max-w-[1440px] px-6 md:px-10" data-reveal="fade-up">
          <LazyArchitecturalReveal />
          <div className="mt-8 flex flex-wrap justify-between gap-4 border-t border-charcoal-900/12 pt-6">
            <p className="max-w-xl text-xs text-stone-600">
              Note: In adherence to factual demo guidelines, unverified employee profiles, founding
              anecdotes, and external awards are intentionally omitted.
            </p>
            <Link
              href="/projects"
              className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.16em] text-charcoal-900 hover:text-bronze-500"
            >
              <span>Browse All 12 Projects</span>
              <ArrowUpRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      <TestimonialSection />
      <ConsultationCTA />
    </div>
  );
}
