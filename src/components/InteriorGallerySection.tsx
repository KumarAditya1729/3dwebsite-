"use client";

import { useState } from "react";
import Image from "next/image";
import { INTERIOR_GALLERY_ITEMS, InteriorGalleryReference } from "@/data/interiors";

const CATEGORIES: Array<"All" | InteriorGalleryReference["spatialCategory"]> = [
  "All",
  "Living & Lounge",
  "Kitchen & Dining",
  "Bedroom Suite",
  "Corporate & Studio",
];

export function InteriorGallerySection() {
  const [filter, setFilter] = useState<(typeof CATEGORIES)[number]>("All");
  const [lightboxItem, setLightboxItem] = useState<InteriorGalleryReference | null>(null);

  const items =
    filter === "All"
      ? INTERIOR_GALLERY_ITEMS
      : INTERIOR_GALLERY_ITEMS.filter((item) => item.spatialCategory === filter);

  return (
    <div>
      <div className="mb-10 flex flex-col justify-between gap-6 border-b border-charcoal-900/12 pb-6 lg:flex-row lg:items-end">
        <div>
          <p className="font-mono-label text-bronze-500">Spatial Reference Gallery</p>
          <h2 className="mt-2 font-display text-4xl font-light text-charcoal-900 md:text-5xl">
            Curated Material &amp; Room Studies
          </h2>
          <p className="mt-2 max-w-2xl text-sm text-stone-600">
            Verified project photography and clearly labeled concept studies. Unexposed Wix
            gallery asset URLs from the public extraction are indexed separately below rather than
            fabricated.
          </p>
        </div>

        <div className="flex flex-wrap gap-2" role="group" aria-label="Filter interior references">
          {CATEGORIES.map((cat) => {
            const active = filter === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setFilter(cat)}
                aria-pressed={active}
                className={`border px-3.5 py-2 font-mono text-[10px] uppercase tracking-[0.16em] transition ${
                  active
                    ? "border-charcoal-900 bg-charcoal-900 text-stone-50"
                    : "border-charcoal-900/15 bg-stone-50 text-charcoal-900 hover:border-bronze-500"
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3">
        {items.map((item) => (
          <article
            key={item.id}
            className="group flex flex-col border border-charcoal-900/12 bg-stone-50"
          >
            <button
              type="button"
              onClick={() => setLightboxItem(item)}
              className="relative aspect-[16/10] w-full overflow-hidden bg-stone-200 text-left"
              aria-label={`Inspect ${item.sourceLabel} in full view`}
            >
              <Image
                src={item.image}
                alt={item.sourceLabel}
                width={980}
                height={551}
                className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.03]"
              />
              <span className="absolute left-3 top-3 border border-stone-50/20 bg-charcoal-900/80 px-2.5 py-1 font-mono text-[9px] uppercase tracking-[0.16em] text-stone-100">
                {item.isConceptReference ? "Concept Study" : "Verified Project Asset"}
              </span>
            </button>

            <div className="flex flex-1 flex-col justify-between p-5">
              <div>
                <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-bronze-500">
                  {item.spatialCategory}
                </p>
                <h3 className="mt-1.5 font-display text-2xl text-charcoal-900">
                  {item.sourceLabel}
                </h3>
                <p className="mt-1 text-xs font-medium text-stone-600">{item.visualTone}</p>
              </div>
              <p className="mt-4 border-t border-charcoal-900/10 pt-3 text-xs leading-relaxed text-stone-600">
                {item.note}
              </p>
            </div>
          </article>
        ))}
      </div>

      {/* Lightbox Modal */}
      {lightboxItem && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={lightboxItem.sourceLabel}
          className="fixed inset-0 z-50 flex items-center justify-center bg-charcoal-900/92 p-4 md:p-10"
          onClick={() => setLightboxItem(null)}
        >
          <div
            className="max-w-5xl w-full border border-stone-50/20 bg-charcoal-900 p-4 text-stone-50"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-3 flex items-center justify-between">
              <div>
                <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-bronze-400">
                  {lightboxItem.spatialCategory}
                </p>
                <h3 className="font-display text-2xl">{lightboxItem.sourceLabel}</h3>
              </div>
              <button
                type="button"
                onClick={() => setLightboxItem(null)}
                className="border border-stone-50/25 px-3 py-1.5 font-mono text-xs uppercase tracking-[0.16em] hover:border-bronze-400"
              >
                Close
              </button>
            </div>
            <div className="relative aspect-[16/9] w-full overflow-hidden bg-charcoal-800">
              <Image
                src={lightboxItem.image}
                alt={lightboxItem.sourceLabel}
                fill
                className="object-contain"
              />
            </div>
            <p className="mt-3 text-xs text-stone-300">{lightboxItem.note}</p>
          </div>
        </div>
      )}
    </div>
  );
}
