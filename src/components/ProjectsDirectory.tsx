"use client";

import { useEffect, useState } from "react";
import { PROJECT_FILTERS, PROJECTS, ProjectFilterCategory } from "@/data/projects";
import { ProjectGrid } from "./EditorialCards";

export function ProjectsDirectory() {
  const [activeFilter, setActiveFilter] = useState<ProjectFilterCategory>("All");

  useEffect(() => {
    const id = window.requestAnimationFrame(() => {
      const params = new URLSearchParams(window.location.search);
      const cat = params.get("category") as ProjectFilterCategory | null;
      if (cat && PROJECT_FILTERS.includes(cat)) {
        setActiveFilter(cat);
      }
    });
    return () => window.cancelAnimationFrame(id);
  }, []);

  const filtered =
    activeFilter === "All"
      ? PROJECTS
      : PROJECTS.filter((project) => project.filterCategory === activeFilter);

  return (
    <div>
      {/* Filter Bar */}
      <div className="mb-12 flex flex-col justify-between gap-6 border-b border-charcoal-900/12 pb-6 lg:flex-row lg:items-end">
        <div>
          <p className="font-mono-label text-bronze-500">
            Verified Catalogue · {filtered.length} of {PROJECTS.length} Projects
          </p>
          <h2 className="mt-2 font-display text-4xl font-light text-charcoal-900 md:text-5xl">
            Architectural Portfolio
          </h2>
        </div>

        <div className="flex flex-wrap gap-2" role="group" aria-label="Filter projects by category">
          {PROJECT_FILTERS.map((category) => {
            const count =
              category === "All"
                ? PROJECTS.length
                : PROJECTS.filter((p) => p.filterCategory === category).length;
            const active = activeFilter === category;
            return (
              <button
                key={category}
                type="button"
                onClick={() => setActiveFilter(category)}
                aria-pressed={active}
                className={`inline-flex items-center gap-2 border px-4 py-2.5 font-mono text-[10px] uppercase tracking-[0.16em] transition ${
                  active
                    ? "border-charcoal-900 bg-charcoal-900 text-stone-50"
                    : "border-charcoal-900/15 bg-stone-50 text-charcoal-900 hover:border-bronze-500"
                }`}
              >
                <span>{category}</span>
                <span className={active ? "text-bronze-400" : "text-stone-500"}>
                  {String(count).padStart(2, "0")}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Editorial Grid */}
      <ProjectGrid projects={filtered} />
    </div>
  );
}
