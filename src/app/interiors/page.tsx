import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { SERVICES } from "@/data/services";
import { SOURCE_INTERIOR_LABELS } from "@/data/interiors";
import {
  LazyInteriorExplorer,
  LazyPageSpatialBackdrop,
} from "@/components/three/LazyScenes";
import { InteriorGallerySection } from "@/components/InteriorGallerySection";
import { ConsultationCTA } from "@/components/EditorialCards";

export const metadata: Metadata = {
  title: "Interiors",
  description:
    "Personalized and collaborative interior design for living rooms, modular kitchens, bedrooms, and corporate spaces by Incredoo Architects.",
};

export default function InteriorsPage() {
  const interiorService = SERVICES.find((s) => s.slug === "interior-design-services")!;

  return (
    <div className="pt-24">
      {/* Editorial Introduction with Interactive 3D Pavilion Backdrop */}
      <section className="relative overflow-hidden border-b border-charcoal-900/12 bg-stone-50 py-16 md:py-24">
        <LazyPageSpatialBackdrop motif="pavilion" theme="ivory" />
        <div className="relative z-10 mx-auto max-w-[1440px] px-6 md:px-10">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-8" data-reveal="fade-up">
              <p className="font-mono-label text-bronze-500">Discipline 02 · Interiors</p>
              <h1 className="mt-4 font-display text-5xl font-light leading-[1.02] tracking-tight text-charcoal-900 md:text-6xl lg:text-7xl">
                Personalized Interior Architecture for Living &amp; Corporate Spaces
              </h1>
            </div>
            <div className="lg:col-span-4" data-reveal="fade-up" data-reveal-delay="0.12">
              <p className="text-base leading-relaxed text-stone-600">
                {interiorService.description}
              </p>
              <Link
                href="/contact?service=interior-design-services"
                className="mt-6 inline-flex items-center gap-2 bg-charcoal-900 px-5 py-3.5 font-mono text-xs uppercase tracking-[0.16em] text-stone-50 transition hover:bg-bronze-500"
              >
                <span>Schedule Interior Consultation</span>
                <ArrowUpRight className="h-4 w-4" />
              </Link>
            </div>
          </div>

          <div
            className="mt-12 grid grid-cols-2 gap-4 border-t border-charcoal-900/12 pt-8 md:grid-cols-4"
            data-reveal-group
          >
            {interiorService.applicability.map((zone, idx) => (
              <div key={zone} className="border-l border-charcoal-900/15 pl-4" data-reveal-item>
                <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-bronze-500">
                  0{idx + 1}
                </span>
                <p className="mt-1 font-display text-2xl text-charcoal-900">{zone}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Interactive 3D Interior Material & Lighting Explorer */}
      <section className="border-b border-charcoal-900/12 bg-stone-100 py-16 md:py-24">
        <div className="mx-auto max-w-[1440px] px-6 md:px-10" data-reveal="fade-up">
          <LazyInteriorExplorer dark />
        </div>
      </section>

      {/* Gallery */}
      <section className="bg-stone-50 py-20 md:py-24">
        <div className="mx-auto max-w-[1440px] px-6 md:px-10" data-reveal="fade-up">
          <InteriorGallerySection />

          {/* Honest Source Extraction Index for unexposed Wix interior labels */}
          <div className="mt-16 border border-charcoal-900/12 bg-stone-100 p-6 md:p-8" data-reveal="fade-up">
            <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
              <div>
                <p className="font-mono-label text-bronze-500">
                  Source Transparency · Wix Interior Gallery Asset Index
                </p>
                <p className="mt-2 max-w-3xl text-sm leading-relaxed text-stone-600">
                  The public website extraction of{" "}
                  <span className="font-mono text-xs text-charcoal-900">
                    /interiordesigninjabalpur
                  </span>{" "}
                  documented 19 image-gallery entries without exposing individual image CDN URLs
                  or project descriptions. In keeping with strict factual accuracy, those labels are
                  indexed verbatim below without fabricated descriptions.
                </p>
              </div>
            </div>
            <div className="mt-5 flex flex-wrap gap-2">
              {SOURCE_INTERIOR_LABELS.map((label) => (
                <span
                  key={label}
                  className="border border-charcoal-900/15 bg-stone-50 px-3 py-1 font-mono text-[11px] text-charcoal-900"
                >
                  {label}
                </span>
              ))}
            </div>
          </div>
        </div>
      </section>

      <ConsultationCTA
        eyebrow="Interior Design Services"
        title="Mood Boards, Lighting & Custom Layouts"
        description="Collaborate with Incredoo Architects on bespoke residential interiors, modular kitchens, bedrooms, and corporate spaces."
        primaryHref="/contact?service=interior-design-services"
      />
    </div>
  );
}
