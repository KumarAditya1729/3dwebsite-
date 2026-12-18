"use client";

import { useState } from "react";
import Image from "next/image";
import { MoveHorizontal } from "lucide-react";

/**
 * Convrse-inspired "2D Plan / Wireframe vs. Photorealistic 3D Reality" interactive split slider.
 * Compares a clean architectural CAD elevation grid overlay against Incredoo's visualization.
 */
export function BlueprintVsRealitySlider() {
  const [splitPercent, setSplitPercent] = useState(52);

  return (
    <div className="border border-stone-50/15 bg-charcoal-900 p-6 text-stone-50 lg:p-10">
      <div className="mb-6 flex flex-col justify-between gap-4 border-b border-stone-50/15 pb-6 lg:flex-row lg:items-end">
        <div>
          <p className="font-mono-label text-bronze-400">
            Interactive Comparison · CAD Blueprint vs. 3D Reality
          </p>
          <h3 className="mt-2 font-display text-3xl font-light tracking-tight md:text-4xl">
            From 2D Architectural Drawings to Living 3D Visualization
          </h3>
        </div>
        <p className="max-w-md text-xs leading-relaxed text-stone-400">
          Drag the slider across the architectural frame to compare structural CAD datum lines
          against rendered daylight, stone materiality, and water-court reflections.
        </p>
      </div>

      <div className="relative aspect-[16/9] w-full overflow-hidden border border-stone-50/15 bg-charcoal-800 select-none">
        {/* Right / Base Layer: Photorealistic Concept Render */}
        <Image
          src="/images/concept/hero-pavilion.jpg"
          alt="Photorealistic 3D architectural pavilion visualization"
          fill
          className="object-cover"
          sizes="(max-width: 1024px) 100vw, 1280px"
        />

        {/* Left / Clipped Layer: Precision Architectural CAD Blueprint Elevation */}
        <div
          className="absolute inset-0 overflow-hidden bg-[#0e1520]"
          style={{ clipPath: `inset(0 ${100 - splitPercent}% 0 0)` }}
        >
          <Image
            src="/images/concept/hero-pavilion.jpg"
            alt="Architectural wireframe elevation reference"
            fill
            className="object-cover opacity-25 grayscale contrast-150 invert"
            sizes="(max-width: 1024px) 100vw, 1280px"
          />
          <svg
            aria-hidden="true"
            viewBox="0 0 1200 675"
            preserveAspectRatio="none"
            className="absolute inset-0 h-full w-full"
          >
            {/* CAD Grid & Structural Elevation Linework */}
            <defs>
              <pattern id="cadGrid" width="40" height="40" patternUnits="userSpaceOnUse">
                <path
                  d="M 40 0 L 0 0 0 40"
                  fill="none"
                  stroke="rgba(184,151,111,0.22)"
                  strokeWidth="0.75"
                />
              </pattern>
            </defs>
            <rect width="1200" height="675" fill="url(#cadGrid)" />
            {/* Datum Lines & Cantilever Section Outlines */}
            <line x1="0" y1="490" x2="1200" y2="490" stroke="#b8976f" strokeWidth="1.2" strokeDasharray="8 6" />
            <line x1="0" y1="305" x2="1200" y2="305" stroke="#78b7e6" strokeWidth="1" strokeDasharray="5 5" />
            <line x1="0" y1="160" x2="1200" y2="160" stroke="#78b7e6" strokeWidth="1" strokeDasharray="5 5" />
            <rect x="210" y="160" width="760" height="145" fill="none" stroke="#b8976f" strokeWidth="1.5" />
            <rect x="150" y="305" width="900" height="185" fill="none" stroke="#78b7e6" strokeWidth="1.5" />
            <line x1="420" y1="305" x2="420" y2="490" stroke="#78b7e6" strokeWidth="1.2" />
            <line x1="640" y1="305" x2="640" y2="490" stroke="#78b7e6" strokeWidth="1.2" />
            <line x1="860" y1="305" x2="860" y2="490" stroke="#78b7e6" strokeWidth="1.2" />
          </svg>
        </div>

        {/* Corner Labels */}
        <span className="pointer-events-none absolute left-4 top-4 border border-sky-400/40 bg-[#0e1520]/85 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.16em] text-sky-300">
          2D CAD &amp; Elevation Grid
        </span>
        <span className="pointer-events-none absolute right-4 top-4 border border-bronze-400/50 bg-charcoal-900/85 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.16em] text-bronze-400">
          3D Photoreal Render (Demo)
        </span>

        {/* Divider Line & Handle */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 z-10 w-px bg-bronze-400 shadow-[0_0_14px_rgba(184,151,111,0.85)]"
          style={{ left: `${splitPercent}%` }}
        >
          <div className="absolute left-1/2 top-1/2 flex h-10 w-10 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-bronze-400 bg-charcoal-900 text-bronze-400 shadow-xl">
            <MoveHorizontal className="h-4 w-4" />
          </div>
        </div>

        {/* Accessible Range Input spanning the whole frame */}
        <input
          type="range"
          min={8}
          max={92}
          value={splitPercent}
          onChange={(e) => setSplitPercent(Number(e.target.value))}
          aria-label="Compare 2D CAD elevation against 3D photorealistic render"
          className="absolute inset-0 z-20 h-full w-full cursor-ew-resize opacity-0"
        />
      </div>
    </div>
  );
}
