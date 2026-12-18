"use client";

import { useState } from "react";
import Image from "next/image";
import { Maximize2, X } from "lucide-react";

export function ProjectLightbox({
  src,
  alt,
  title,
  width,
  height,
}: {
  src: string;
  alt: string;
  title: string;
  width: number;
  height: number;
}) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <div className="group relative overflow-hidden border border-charcoal-900/12 bg-stone-200">
        <Image
          src={src}
          alt={alt}
          width={width}
          height={height}
          priority
          className="h-auto max-h-[72vh] w-full object-cover"
        />
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label={`Open full-screen lightbox for ${title}`}
          className="absolute bottom-4 right-4 inline-flex items-center gap-2 border border-stone-50/30 bg-charcoal-900/80 px-4 py-2.5 font-mono text-[10px] uppercase tracking-[0.18em] text-stone-50 backdrop-blur-sm transition hover:border-bronze-400 hover:bg-bronze-500"
        >
          <Maximize2 className="h-3.5 w-3.5" />
          <span>Inspect Full Frame</span>
        </button>
      </div>

      {open && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`${title} full-screen gallery view`}
          className="fixed inset-0 z-50 flex flex-col justify-between bg-charcoal-900/95 p-6 text-stone-50 md:p-10"
          onClick={() => setOpen(false)}
        >
          <div className="flex items-center justify-between">
            <span className="font-mono text-xs uppercase tracking-[0.18em] text-bronze-400">
              {title} — Primary Architectural Visual
            </span>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="inline-flex items-center gap-2 border border-stone-50/25 px-4 py-2 font-mono text-xs uppercase tracking-[0.16em] hover:border-bronze-400"
            >
              <span>Close</span>
              <X className="h-4 w-4" />
            </button>
          </div>

          <div
            className="relative mx-auto my-6 h-[75vh] w-full max-w-6xl"
            onClick={(e) => e.stopPropagation()}
          >
            <Image src={src} alt={alt} fill className="object-contain" />
          </div>

          <p className="text-center font-mono text-[10px] uppercase tracking-[0.16em] text-stone-400">
            Verified client visual asset · Click backdrop to close
          </p>
        </div>
      )}
    </>
  );
}
