"use client";

import { ArchitecturalMaterialId, MATERIAL_SPECS } from "./proceduralTextures";

const MATERIAL_ORDER: ArchitecturalMaterialId[] = [
  "stone",
  "concrete",
  "timber",
  "marble",
  "glass",
  "metal",
];

const SWATCH_CLASSES: Record<ArchitecturalMaterialId, string> = {
  stone: "bg-[#DFD4C1]",
  concrete: "bg-[#CBC6BC]",
  timber: "bg-[#7A5B3E]",
  marble: "bg-[#EFEAE0]",
  glass: "bg-gradient-to-br from-[#D9E3E0] to-[#9EB2AE]",
  metal: "bg-gradient-to-br from-[#B8976F] to-[#745939]",
};

export function MaterialExplorer({
  value,
  onChange,
  dark = true,
}: {
  value: ArchitecturalMaterialId;
  onChange: (material: ArchitecturalMaterialId) => void;
  dark?: boolean;
}) {
  const active = MATERIAL_SPECS[value];

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <span
          className={`font-mono text-[10px] uppercase tracking-[0.18em] ${
            dark ? "text-bronze-400" : "text-bronze-500"
          }`}
        >
          Material Palette
        </span>
        <span className={`font-mono text-[10px] ${dark ? "text-stone-400" : "text-stone-600"}`}>
          {active.subtitle}
        </span>
      </div>

      <div
        className="grid grid-cols-2 gap-2 sm:grid-cols-3"
        role="group"
        aria-label="Architectural material selector"
      >
        {MATERIAL_ORDER.map((id) => {
          const spec = MATERIAL_SPECS[id];
          const selected = value === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => onChange(id)}
              aria-pressed={selected}
              className={`group flex flex-col items-start gap-1.5 border px-2.5 py-2 text-left transition ${
                selected
                  ? "border-bronze-500 bg-bronze-500/15"
                  : dark
                    ? "border-stone-50/15 bg-charcoal-900/50 hover:border-stone-50/35"
                    : "border-charcoal-900/15 bg-stone-50 hover:border-charcoal-900/40"
              }`}
            >
              <span
                aria-hidden="true"
                className={`h-4 w-full border border-charcoal-900/15 ${SWATCH_CLASSES[id]}`}
              />
              <span
                className={`font-mono text-[10px] uppercase tracking-[0.1em] ${
                  selected
                    ? dark
                      ? "text-bronze-400"
                      : "text-bronze-500"
                    : dark
                      ? "text-stone-200"
                      : "text-charcoal-900"
                }`}
              >
                {spec.name}
              </span>
            </button>
          );
        })}
      </div>

      <p className={`text-xs leading-relaxed ${dark ? "text-stone-300" : "text-stone-600"}`}>
        {active.finishNote}
      </p>
    </div>
  );
}
