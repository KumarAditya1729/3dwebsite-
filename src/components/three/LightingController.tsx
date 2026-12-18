"use client";

import { Sun, Sunset, Moon, Sunrise } from "lucide-react";
import { LIGHTING_PRESETS, LightingPresetId } from "./proceduralTextures";

const PRESET_ORDER: LightingPresetId[] = ["morning", "afternoon", "golden", "night"];

const PRESET_ICONS: Record<LightingPresetId, typeof Sun> = {
  morning: Sunrise,
  afternoon: Sun,
  golden: Sunset,
  night: Moon,
};

export function LightingController({
  value,
  onChange,
  compact = false,
  dark = true,
}: {
  value: LightingPresetId;
  onChange: (preset: LightingPresetId) => void;
  compact?: boolean;
  dark?: boolean;
}) {
  const active = LIGHTING_PRESETS[value];

  return (
    <div className="space-y-2.5">
      {!compact && (
        <div className="flex items-center justify-between gap-2">
          <span
            className={`font-mono text-[10px] uppercase tracking-[0.18em] ${
              dark ? "text-bronze-400" : "text-bronze-500"
            }`}
          >
            Solar & Cove Lighting
          </span>
          <span className={`font-mono text-[10px] ${dark ? "text-stone-400" : "text-stone-600"}`}>
            {active.timeLabel}
          </span>
        </div>
      )}

      <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-4" role="group" aria-label="Day and night lighting modes">
        {PRESET_ORDER.map((id) => {
          const preset = LIGHTING_PRESETS[id];
          const Icon = PRESET_ICONS[id];
          const isSelected = value === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => onChange(id)}
              aria-pressed={isSelected}
              className={`flex items-center justify-center gap-1.5 border px-3 py-2 font-mono text-[10px] uppercase tracking-[0.14em] transition ${
                isSelected
                  ? "border-bronze-500 bg-bronze-500 text-stone-50"
                  : dark
                    ? "border-stone-50/15 bg-charcoal-900/60 text-stone-300 hover:border-bronze-400 hover:text-stone-50"
                    : "border-charcoal-900/15 bg-stone-50 text-charcoal-900 hover:border-bronze-500"
              }`}
            >
              <Icon className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{preset.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
