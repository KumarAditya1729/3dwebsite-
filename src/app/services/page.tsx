import type { Metadata } from "next";
import { LazyPageSpatialBackdrop } from "@/components/three/LazyScenes";
import { ServicesExperience } from "@/components/ServicesExperience";
import { ConsultationCTA } from "@/components/EditorialCards";

export const metadata: Metadata = {
  title: "Services",
  description:
    "Six integrated services by Incredoo Architects: consultation, architectural drawings, interiors, construction supervision, 360 VR tours, and architectural films.",
};

export default function ServicesPage() {
  return (
    <div className="pt-24">
      <section className="relative overflow-hidden border-b border-charcoal-900/12 bg-stone-50 py-16 md:py-20">
        <LazyPageSpatialBackdrop motif="compass" theme="ivory" />
        <div className="relative z-10 mx-auto max-w-[1440px] px-6 md:px-10" data-reveal="fade-up">
          <p className="font-mono-label text-bronze-500">Six Integrated Disciplines</p>
          <h1 className="mt-4 max-w-4xl font-display text-5xl font-light leading-[1.02] tracking-tight text-charcoal-900 md:text-6xl lg:text-7xl">
            From Feasibility &amp; Drawings to Site Execution &amp; 360° VR
          </h1>
          <p className="mt-5 max-w-2xl text-base leading-relaxed text-stone-600">
            Every service scope below reflects Incredoo Architects’ public service catalog. Pricing
            for all engagements is handled individually (“As Per Discussion”), and sessions are
            available in Jabalpur and remotely across India.
          </p>
        </div>
      </section>

      <section className="bg-stone-100 py-16 md:py-24">
        <div className="mx-auto max-w-[1440px] px-6 md:px-10" data-reveal="fade-up">
          <ServicesExperience />
        </div>
      </section>

      <ConsultationCTA />
    </div>
  );
}
