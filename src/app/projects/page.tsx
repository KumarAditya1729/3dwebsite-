import type { Metadata } from "next";
import {
  LazyInteractiveMasterplan,
  LazyLocation3DTerrainMap,
  LazyPageSpatialBackdrop,
} from "@/components/three/LazyScenes";
import { ProjectsDirectory } from "@/components/ProjectsDirectory";
import { ConsultationCTA } from "@/components/EditorialCards";

export const metadata: Metadata = {
  title: "Projects",
  description:
    "Explore all 12 architectural projects by Incredoo Architects across apartments, townships, resorts, and residential developments.",
};

export default function ProjectsPage() {
  return (
    <div className="pt-24">
      <section className="relative overflow-hidden border-b border-charcoal-900/12 bg-stone-50 py-16 md:py-20">
        <LazyPageSpatialBackdrop motif="masterplan" theme="ivory" />
        <div className="relative z-10 mx-auto max-w-[1440px] px-6 md:px-10" data-reveal="fade-up">
          <p className="font-mono-label text-bronze-500">Portfolio Index · 12 Developments</p>
          <h1 className="mt-4 max-w-4xl font-display text-5xl font-light leading-[1.02] tracking-tight text-charcoal-900 md:text-6xl lg:text-7xl">
            Residential Communities, High-Rises &amp; Destination Resorts
          </h1>
          <p className="mt-5 max-w-2xl text-base leading-relaxed text-stone-600">
            Every project below presents source-verified client metadata, locations, completion
            years, and primary project imagery from Incredoo Architects’ public portfolio.
          </p>
        </div>
      </section>

      {/* Interactive 3D Masterplan & Location Terrain Explorers */}
      <section className="border-b border-charcoal-900/12 bg-stone-100 py-14 md:py-20">
        <div className="mx-auto max-w-[1440px] space-y-10 px-6 md:px-10" data-reveal="fade-up">
          <LazyInteractiveMasterplan />
          <LazyLocation3DTerrainMap />
        </div>
      </section>

      {/* Filterable Project Catalogue */}
      <section className="bg-stone-50 py-20 md:py-24">
        <div className="mx-auto max-w-[1440px] px-6 md:px-10" data-reveal="fade-up">
          <ProjectsDirectory />
        </div>
      </section>

      <ConsultationCTA
        eyebrow="Commission a Project"
        title="Discuss Your Residential or Commercial Site"
        primaryHref="/contact"
        secondaryLabel="Explore Services"
        secondaryHref="/services"
      />
    </div>
  );
}
