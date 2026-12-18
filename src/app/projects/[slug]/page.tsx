import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowUpRight, ExternalLink } from "lucide-react";
import { getProjectBySlug, getRelatedProjects, PROJECTS } from "@/data/projects";
import { ProjectLightbox } from "@/components/ProjectLightbox";
import { LazyPageSpatialBackdrop } from "@/components/three/LazyScenes";
import { ConsultationCTA, ProjectCard } from "@/components/EditorialCards";

export function generateStaticParams() {
  return PROJECTS.map((project) => ({ slug: project.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const project = getProjectBySlug(slug);
  if (!project) return { title: "Project Not Found" };
  return {
    title: project.title,
    description: `${project.title} — ${project.buildingType} in ${project.location} (${project.year}).`,
  };
}

export default async function ProjectDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const project = getProjectBySlug(slug);
  if (!project) notFound();

  const related = getRelatedProjects(project, 3);

  return (
    <div className="pt-24">
      {/* Header & Breadcrumb with 3D Masterplan Backdrop */}
      <section className="relative overflow-hidden border-b border-charcoal-900/12 bg-stone-50 py-14 md:py-20">
        <LazyPageSpatialBackdrop motif="masterplan" theme="ivory" />
        <div className="relative z-10 mx-auto max-w-[1440px] px-6 md:px-10" data-reveal="fade-up">
          <Link
            href="/projects"
            className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.16em] text-stone-600 transition hover:text-bronze-500"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to All 12 Projects</span>
          </Link>

          <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-8">
              <p className="font-mono-label text-bronze-500">{project.listingLabel}</p>
              <h1 className="mt-3 font-display text-5xl font-light leading-[1.02] tracking-tight text-charcoal-900 md:text-6xl lg:text-7xl">
                {project.title}
              </h1>
            </div>

            <div className="lg:col-span-4 lg:text-right">
              <Link
                href={`/contact?project=${encodeURIComponent(project.title)}`}
                className="inline-flex items-center gap-2 bg-charcoal-900 px-6 py-3.5 font-mono text-xs uppercase tracking-[0.16em] text-stone-50 transition hover:bg-bronze-500"
              >
                <span>Enquire About Similar Scope</span>
                <ArrowUpRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Main Image & Source-Verified Metadata */}
      <section className="bg-stone-50 py-14 md:py-20">
        <div className="mx-auto grid max-w-[1440px] grid-cols-1 gap-12 px-6 md:px-10 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <ProjectLightbox
              src={project.image}
              alt={`${project.title} — ${project.buildingType} in ${project.location}`}
              title={project.title}
              width={project.width}
              height={project.height}
            />

            <div className="mt-6 border border-charcoal-900/12 bg-stone-100 p-6">
              <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-bronze-500">
                Gallery Coverage Note
              </p>
              <p className="mt-2 text-sm leading-relaxed text-stone-600">
                This case study displays the primary verified architectural image extracted from
                Incredoo Architects’ public project record. Additional gallery frames exist on the
                published Wix detail page; unverified metrics, floor areas, or invented project
                stories are intentionally excluded.
              </p>
            </div>
          </div>

          {/* Metadata Column */}
          <aside className="lg:col-span-4">
            <div className="border border-charcoal-900/15 bg-stone-100 p-7">
              <h2 className="font-mono-label text-bronze-500">Verified Project Specification</h2>

              <dl className="mt-6 divide-y divide-charcoal-900/12 border-y border-charcoal-900/12 text-sm">
                <div className="flex justify-between gap-4 py-3.5">
                  <dt className="font-mono text-[11px] uppercase tracking-[0.12em] text-stone-600">
                    Category
                  </dt>
                  <dd className="text-right font-medium text-charcoal-900">
                    {project.listingLabel}
                  </dd>
                </div>

                <div className="flex justify-between gap-4 py-3.5">
                  <dt className="font-mono text-[11px] uppercase tracking-[0.12em] text-stone-600">
                    Building Type
                  </dt>
                  <dd className="text-right font-medium text-charcoal-900">
                    {project.buildingType}
                  </dd>
                </div>

                <div className="flex justify-between gap-4 py-3.5">
                  <dt className="font-mono text-[11px] uppercase tracking-[0.12em] text-stone-600">
                    Location
                  </dt>
                  <dd className="text-right font-medium text-charcoal-900">{project.location}</dd>
                </div>

                <div className="flex justify-between gap-4 py-3.5">
                  <dt className="font-mono text-[11px] uppercase tracking-[0.12em] text-stone-600">
                    Year
                  </dt>
                  <dd className="text-right font-medium text-charcoal-900">{project.year}</dd>
                </div>

                {project.clientOrDeveloper && (
                  <div className="flex justify-between gap-4 py-3.5">
                    <dt className="font-mono text-[11px] uppercase tracking-[0.12em] text-stone-600">
                      Client / Developer
                    </dt>
                    <dd className="text-right font-medium text-charcoal-900">
                      {project.clientOrDeveloper}
                    </dd>
                  </div>
                )}

                {project.siteScaleNote && (
                  <div className="flex justify-between gap-4 py-3.5">
                    <dt className="font-mono text-[11px] uppercase tracking-[0.12em] text-stone-600">
                      Site Scale
                    </dt>
                    <dd className="text-right font-medium text-charcoal-900">
                      {project.siteScaleNote}
                    </dd>
                  </div>
                )}
              </dl>

              <div className="mt-6 space-y-3">
                <a
                  href={project.sourceDetailUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="flex w-full items-center justify-between border border-charcoal-900/20 bg-stone-50 px-4 py-3 font-mono text-[11px] uppercase tracking-[0.14em] text-charcoal-900 transition hover:border-bronze-500"
                >
                  <span>Original Published Record</span>
                  <ExternalLink className="h-3.5 w-3.5 text-bronze-500" />
                </a>
                <Link
                  href="/contact"
                  className="flex w-full items-center justify-between bg-bronze-500 px-4 py-3.5 font-mono text-[11px] uppercase tracking-[0.16em] text-stone-50 transition hover:bg-bronze-400"
                >
                  <span>Schedule a Consultation</span>
                  <ArrowUpRight className="h-4 w-4" />
                </Link>
              </div>
            </div>
          </aside>
        </div>
      </section>

      {/* Related Projects */}
      <section className="border-t border-charcoal-900/12 bg-stone-100/70 py-20">
        <div className="mx-auto max-w-[1440px] px-6 md:px-10">
          <div className="mb-10 flex items-end justify-between">
            <div>
              <p className="font-mono-label text-bronze-500">Continue Exploring</p>
              <h2 className="mt-2 font-display text-4xl font-light text-charcoal-900">
                Related Architectural Work
              </h2>
            </div>
            <Link
              href="/projects"
              className="font-mono text-xs uppercase tracking-[0.16em] text-charcoal-900 hover:text-bronze-500"
            >
              All Projects →
            </Link>
          </div>
          <div className="grid grid-cols-1 gap-8 md:grid-cols-3" data-reveal-group>
            {related.map((item, idx) => (
              <ProjectCard key={item.slug} project={item} index={idx} />
            ))}
          </div>
        </div>
      </section>

      <ConsultationCTA />
    </div>
  );
}
