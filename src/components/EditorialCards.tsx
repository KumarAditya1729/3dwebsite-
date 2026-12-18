"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Quote } from "lucide-react";
import { ProjectItem } from "@/data/projects";
import { JournalArticle } from "@/data/journal";
import { SITE_INFO } from "@/data/site";
import { ensureGsapRegistered, usePrefersReducedMotion } from "@/lib/motion";
import { TiltCard } from "./TiltCard";

export function ArchitecturalImageReveal({
  src,
  alt,
  width,
  height,
  className = "",
  imgClassName = "",
  priority = false,
}: {
  src: string;
  alt: string;
  width: number;
  height: number;
  className?: string;
  imgClassName?: string;
  priority?: boolean;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const reducedMotion = usePrefersReducedMotion();

  useEffect(() => {
    const el = containerRef.current;
    if (!el || reducedMotion) return;
    const gsap = ensureGsapRegistered();
    const ctx = gsap.context(() => {
      gsap.fromTo(
        el,
        { clipPath: "inset(6% 0% 6% 0%)", opacity: 0.75 },
        {
          clipPath: "inset(0% 0% 0% 0%)",
          opacity: 1,
          duration: 0.9,
          ease: "power3.out",
          scrollTrigger: {
            trigger: el,
            start: "top 88%",
            once: true,
          },
        },
      );
    }, el);
    return () => ctx.revert();
  }, [reducedMotion]);

  return (
    <div ref={containerRef} className={`relative overflow-hidden bg-stone-200 ${className}`}>
      <Image
        src={src}
        alt={alt}
        width={width}
        height={height}
        priority={priority}
        className={`h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.035] ${imgClassName}`}
      />
    </div>
  );
}

export function ProjectCard({
  project,
  index,
  featuredLayout = false,
}: {
  project: ProjectItem;
  index: number;
  featuredLayout?: boolean;
}) {
  const spanClass = featuredLayout
    ? index === 0
      ? "md:col-span-2 lg:col-span-4"
      : index === 1
        ? "lg:col-span-2"
        : index === 2
          ? "lg:col-span-2"
          : index === 3
            ? "md:col-span-2 lg:col-span-4"
            : "lg:col-span-3"
    : "";

  const aspectClass = featuredLayout
    ? index === 0 || index === 3
      ? "aspect-[16/9]"
      : "aspect-[16/10]"
    : project.aspectPreference === "portrait"
      ? "aspect-[4/5]"
      : project.aspectPreference === "square"
        ? "aspect-[1/1]"
        : "aspect-[16/10]";

  return (
    <TiltCard
      data-reveal-item
      maxTilt={3.6}
      sheenOpacity={0.14}
      className={`group flex flex-col border-b border-charcoal-900/12 pb-6 ${spanClass}`}
    >
      <article className="flex h-full flex-col">
        <Link href={`/projects/${project.slug}`} className="block">
          <ArchitecturalImageReveal
            src={project.image}
            alt={`${project.title} — ${project.buildingType} in ${project.location}`}
            width={project.width}
            height={project.height}
            className={aspectClass}
          />

          <div className="mt-4 flex items-start justify-between gap-4">
            <div>
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-[11px] uppercase tracking-[0.14em] text-stone-600">
                <span className="text-bronze-500">{String(index + 1).padStart(2, "0")}</span>
                <span>{project.listingLabel}</span>
                <span>·</span>
                <span>{project.year}</span>
              </div>
              <h3 className="mt-1.5 font-display text-2xl font-normal tracking-tight text-charcoal-900 transition-colors group-hover:text-bronze-500 md:text-3xl">
                {project.title}
              </h3>
              <p className="mt-1 text-sm text-stone-600">
                {project.location}
                {project.clientOrDeveloper ? ` · ${project.clientOrDeveloper}` : ""}
              </p>
            </div>

            <span
              aria-hidden="true"
              className="mt-1 inline-flex h-9 w-9 shrink-0 items-center justify-center border border-charcoal-900/15 text-charcoal-900 transition group-hover:border-bronze-500 group-hover:bg-bronze-500 group-hover:text-stone-50"
            >
              <ArrowUpRight className="h-4 w-4" />
            </span>
          </div>
        </Link>
      </article>
    </TiltCard>
  );
}

export function ProjectGrid({
  projects,
  featuredLayout = false,
}: {
  projects: ProjectItem[];
  featuredLayout?: boolean;
}) {
  return (
    <div
      data-reveal-group
      className={`grid grid-cols-1 gap-x-8 gap-y-12 md:grid-cols-2 ${
        featuredLayout ? "lg:grid-cols-6" : "lg:grid-cols-3"
      }`}
    >
      {projects.map((project, idx) => (
        <ProjectCard
          key={project.slug}
          project={project}
          index={idx}
          featuredLayout={featuredLayout}
        />
      ))}
    </div>
  );
}

export function EditorialCard({ article, index }: { article: JournalArticle; index: number }) {
  return (
    <TiltCard
      data-reveal-item
      maxTilt={4.0}
      sheenOpacity={0.15}
      className="group flex flex-col justify-between border border-charcoal-900/12 bg-stone-50 transition hover:border-bronze-500/60"
    >
      <article className="flex h-full flex-col justify-between">
        <Link href={`/journal/${article.slug}`} className="flex h-full flex-col">
          <div className="aspect-[16/10] overflow-hidden bg-stone-200">
            <Image
              src={article.coverImage}
              alt={article.title}
              width={980}
              height={551}
              className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.03]"
            />
          </div>
          <div className="flex flex-1 flex-col justify-between p-6 md:p-7">
            <div>
              <div className="flex flex-wrap items-center gap-2 font-mono text-[10px] uppercase tracking-[0.16em] text-stone-600">
                <span className="text-bronze-500">0{index + 1}</span>
                <span>·</span>
                <span>{article.publishedLabel}</span>
                <span>·</span>
                <span>{article.readingTime}</span>
              </div>
              <h3 className="mt-3 font-display text-2xl font-normal leading-snug text-charcoal-900 transition-colors group-hover:text-bronze-500">
                {article.title}
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-stone-600">{article.excerpt}</p>
            </div>
            <div className="mt-6 flex items-center justify-between border-t border-charcoal-900/10 pt-4 font-mono text-[11px] uppercase tracking-[0.16em] text-charcoal-900">
              <span>Read Essay</span>
              <ArrowUpRight className="h-4 w-4 text-bronze-500 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </div>
          </div>
        </Link>
      </article>
    </TiltCard>
  );
}

export function TestimonialSection() {
  return (
    <section className="border-y border-charcoal-900/12 bg-stone-100 py-20 md:py-28">
      <div className="mx-auto max-w-[1440px] px-6 md:px-10">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-3" data-reveal="fade-up">
            <p className="font-mono-label text-bronze-500">Client Perspective</p>
            <p className="mt-2 text-sm text-stone-600">
              Verified client testimonial from the public Incredoo Architects portfolio.
            </p>
          </div>

          <div
            className="lg:col-span-9 lg:border-l lg:border-charcoal-900/15 lg:pl-12"
            data-reveal="blur-in"
          >
            <Quote className="h-8 w-8 text-bronze-500/60" aria-hidden="true" />
            <blockquote className="mt-4 font-display text-3xl font-light leading-snug text-charcoal-900 md:text-4xl lg:text-[2.75rem]">
              “{SITE_INFO.testimonial.quote}”
            </blockquote>
            <figcaption className="mt-6 flex items-center gap-3 font-mono text-xs uppercase tracking-[0.18em] text-charcoal-900">
              <span data-rule-reveal className="h-px w-8 bg-bronze-500" aria-hidden="true" />
              <span>{SITE_INFO.testimonial.attribution}</span>
              <span className="text-stone-600">· {SITE_INFO.testimonial.role}</span>
            </figcaption>
          </div>
        </div>
      </div>
    </section>
  );
}

export function ConsultationCTA({
  eyebrow = "Begin Your Project",
  title = "Schedule an Architectural Consultation",
  description = "Discuss site requirements, 2D/3D spatial planning, interiors, or 360° VR visualization with Incredoo Architects in Jabalpur or remotely across India.",
  primaryLabel = "Schedule a Consultation",
  primaryHref = "/contact",
  secondaryLabel = "Explore All 12 Projects",
  secondaryHref = "/projects",
  dark = false,
}: {
  eyebrow?: string;
  title?: string;
  description?: string;
  primaryLabel?: string;
  primaryHref?: string;
  secondaryLabel?: string;
  secondaryHref?: string;
  dark?: boolean;
}) {
  return (
    <section
      className={`border-t py-20 md:py-24 ${
        dark
          ? "border-stone-50/15 bg-charcoal-800 text-stone-50"
          : "border-charcoal-900/12 bg-stone-200/70 text-charcoal-900"
      }`}
    >
      <div
        className="mx-auto flex max-w-[1440px] flex-col justify-between gap-8 px-6 md:px-10 lg:flex-row lg:items-end"
        data-reveal="fade-up"
      >
        <div className="max-w-2xl">
          <p className="font-mono-label text-bronze-500">{eyebrow}</p>
          <h2 className="mt-3 font-display text-4xl font-light tracking-tight md:text-5xl">
            {title}
          </h2>
          <p className={`mt-4 text-base leading-relaxed ${dark ? "text-stone-300" : "text-stone-600"}`}>
            {description}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-4">
          <Link
            href={primaryHref}
            className="inline-flex items-center gap-3 bg-bronze-500 px-6 py-4 font-mono text-xs uppercase tracking-[0.18em] text-stone-50 transition hover:bg-bronze-400"
          >
            <span>{primaryLabel}</span>
            <ArrowUpRight className="h-4 w-4" />
          </Link>
          <Link
            href={secondaryHref}
            className={`inline-flex items-center gap-2 border px-6 py-4 font-mono text-xs uppercase tracking-[0.18em] transition ${
              dark
                ? "border-stone-50/25 text-stone-100 hover:border-bronze-400"
                : "border-charcoal-900/25 text-charcoal-900 hover:border-charcoal-900"
            }`}
          >
            <span>{secondaryLabel}</span>
          </Link>
        </div>
      </div>
    </section>
  );
}
