import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { PROJECTS } from "@/data/projects";
import { SERVICES } from "@/data/services";
import { BlueprintVsRealitySlider } from "@/components/BlueprintVsRealitySlider";
import {
  LazyArchitecturalReveal,
  LazyBuildingExplorer,
  LazyPageSpatialBackdrop,
} from "@/components/three/LazyScenes";
import { TiltCard } from "@/components/TiltCard";
import { ConsultationCTA, ProjectGrid } from "@/components/EditorialCards";

export const metadata: Metadata = {
  title: "Architecture",
  description:
    "2D spatial planning, 3D elevation designs, residential, apartment, township, and resort architecture by Incredoo Architects.",
};

const TYPOLOGIES = [
  {
    code: "01",
    title: "Apartment & High-Rise Living",
    count: PROJECTS.filter((p) => p.filterCategory === "Apartment Project").length,
    description:
      "Multi-storey apartment buildings balancing structural efficiency, daylighting, facade rhythm, and resident amenities across urban contexts.",
    filterQuery: "Apartment Project",
  },
  {
    code: "02",
    title: "Townships & Masterplanned Communities",
    count: PROJECTS.filter((p) => p.filterCategory === "Township Project").length,
    description:
      "Integrated township planning and large-scale smart community layouts coordinating plot zoning, circulation, and architectural guidelines.",
    filterQuery: "Township Project",
  },
  {
    code: "03",
    title: "Resorts & Hospitality Retreats",
    count: PROJECTS.filter((p) => p.filterCategory === "Resort Project").length,
    description:
      "Nature farm resorts and destination retreats shaped around landscape topography, water courts, and serene guest pavilions.",
    filterQuery: "Resort Project",
  },
  {
    code: "04",
    title: "Residential Colonies & Private Homes",
    count: PROJECTS.filter((p) => p.filterCategory === "Residential Project").length,
    description:
      "Custom 2D floor plans, spatial zoning, and 3D elevation concepts tailored to site requirements and local building regulations.",
    filterQuery: "Residential Project",
  },
];

export default function ArchitecturePage() {
  const architectureService = SERVICES.find((s) => s.slug === "architecture-design-drawings")!;
  const featuredArchProjects = PROJECTS.slice(0, 6);

  return (
    <div className="pt-24">
      {/* Editorial Hero with Interactive 3D Architectural Colonnade Backdrop */}
      <section className="relative overflow-hidden border-b border-charcoal-900/12 bg-stone-50 py-16 md:py-24">
        <LazyPageSpatialBackdrop motif="colonnade" theme="ivory" />
        <div className="relative z-10 mx-auto max-w-[1440px] px-6 md:px-10">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-8" data-reveal="fade-up">
              <p className="font-mono-label text-bronze-500">Discipline 01 · Architecture</p>
              <h1 className="mt-4 font-display text-5xl font-light leading-[1.02] tracking-tight text-charcoal-900 md:text-6xl lg:text-7xl">
                Spatial Planning, 2D Drawings &amp; 3D Architectural Form
              </h1>
            </div>
            <div className="lg:col-span-4" data-reveal="fade-up" data-reveal-delay="0.12">
              <p className="text-base leading-relaxed text-stone-600">
                {architectureService.description}
              </p>
              <Link
                href="/contact?service=architecture-design-drawings"
                className="mt-6 inline-flex items-center gap-2 bg-charcoal-900 px-5 py-3.5 font-mono text-xs uppercase tracking-[0.16em] text-stone-50 transition hover:bg-bronze-500"
              >
                <span>Discuss an Architectural Brief</span>
                <ArrowUpRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Interactive Architectural Reveal (2D Linework -> Massing -> PBR) */}
      <section className="border-b border-charcoal-900/12 bg-stone-100 py-16 md:py-24">
        <div className="mx-auto max-w-[1440px] space-y-12 px-6 md:px-10" data-reveal="fade-up">
          <BlueprintVsRealitySlider />
          <LazyArchitecturalReveal />
        </div>
      </section>

      {/* Typologies Supported by Catalogue */}
      <section className="border-b border-charcoal-900/12 bg-stone-50 py-20 md:py-24">
        <div className="mx-auto max-w-[1440px] px-6 md:px-10">
          <div className="mb-12 max-w-2xl" data-reveal="fade-up">
            <p className="font-mono-label text-bronze-500">Architectural Typologies</p>
            <h2 className="mt-3 font-display text-4xl font-light tracking-tight text-charcoal-900 md:text-5xl">
              Built Across Scales &amp; Contexts
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-2" data-reveal-group>
            {TYPOLOGIES.map((t) => (
              <TiltCard
                key={t.code}
                data-reveal-item
                maxTilt={3.8}
                sheenOpacity={0.14}
                className="flex flex-col justify-between border border-charcoal-900/12 bg-stone-100/60 p-8"
              >
                <div>
                  <div className="flex items-center justify-between font-mono text-xs uppercase tracking-[0.16em]">
                    <span className="text-bronze-500">{t.code}</span>
                    <span className="text-stone-600">
                      {t.count} {t.count === 1 ? "Listed Project" : "Listed Projects"}
                    </span>
                  </div>
                  <h3 className="mt-4 font-display text-3xl font-normal text-charcoal-900">
                    {t.title}
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-stone-600">{t.description}</p>
                </div>

                <div className="mt-8 border-t border-charcoal-900/10 pt-4">
                  <Link
                    href={`/projects?category=${encodeURIComponent(t.filterQuery)}`}
                    className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.16em] text-charcoal-900 hover:text-bronze-500"
                  >
                    <span>Filter {t.filterQuery}s</span>
                    <ArrowUpRight className="h-4 w-4" />
                  </Link>
                </div>
              </TiltCard>
            ))}
          </div>
        </div>
      </section>

      {/* Building Explorer with FloorSelector */}
      <section className="bg-charcoal-900 py-20 text-stone-50 md:py-24">
        <div className="mx-auto max-w-[1440px] px-6 md:px-10" data-reveal="fade-up">
          <LazyBuildingExplorer />
        </div>
      </section>

      {/* Project-Led Visual Storytelling */}
      <section className="bg-stone-50 py-20 md:py-24">
        <div className="mx-auto max-w-[1440px] px-6 md:px-10">
          <div
            className="mb-12 flex flex-col justify-between gap-4 border-b border-charcoal-900/12 pb-6 md:flex-row md:items-end"
            data-reveal="fade-up"
          >
            <div>
              <p className="font-mono-label text-bronze-500">Catalogue Excerpt</p>
              <h2 className="mt-2 font-display text-4xl font-light text-charcoal-900">
                Architectural Developments
              </h2>
            </div>
            <Link
              href="/projects"
              className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.16em] text-charcoal-900 hover:text-bronze-500"
            >
              <span>View Full Portfolio (12)</span>
              <ArrowUpRight className="h-4 w-4" />
            </Link>
          </div>
          <ProjectGrid projects={featuredArchProjects} />
        </div>
      </section>

      <ConsultationCTA
        eyebrow="Architectural Consultation"
        title="Begin 2D Planning & 3D Elevation Studies"
        description="Review site feasibility, local building regulations, and custom floor-plan concepts with Incredoo Architects."
        primaryHref="/contact?service=architecture-design-drawings"
      />
    </div>
  );
}
