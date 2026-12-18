"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
import dynamic from "next/dynamic";
import * as THREE from "three";
import { Canvas } from "@react-three/fiber";
import { EffectComposer, Bloom } from "@react-three/postprocessing";
import {
  APARTMENT_ROOMS,
  BUILDING_CONFIG,
  RECEPTION_DIALOGUE,
  getApartmentById,
  getFloorConfig,
  type RoomId,
} from "@/data/showroom";
import {
  getEquipmentById,
  getEquipmentForApartment,
  type EquipmentCategory,
} from "@/data/equipment";
import { APARTMENT_LIFESTYLE_ROSTER, SHOWROOM_RECEPTION_ROSTER } from "@/data/humans";
import { preloadHumanArchetypes } from "@/lib/humanCharacterEngine";
import {
  AdaptivePerformanceMonitor,
  detectHardwareQualityProfile,
  getCappedDpr,
  useDocumentVisible,
} from "@/lib/performanceEngine";
import {
  useShowroomStore,
  type CabinetMaterialId,
  type FloorMaterialId,
  type LightingMode,
  type WallMaterialId,
} from "@/store/useShowroomStore";

const Tower5Interactive = dynamic(
  () => import("./Tower5Interactive").then((m) => m.Tower5Interactive),
  { ssr: false },
);
const ApartmentWalkthroughScene = dynamic(
  () => import("./ApartmentWalkthroughScene").then((m) => m.ApartmentWalkthroughScene),
  { ssr: false },
);
const ReceptionScene = dynamic(
  () => import("./ReceptionScene").then((m) => m.ReceptionScene),
  { ssr: false },
);

const EQUIPMENT_CATEGORIES: ("All" | EquipmentCategory)[] = [
  "All",
  "Electrical",
  "Furniture & Furnishings",
  "Bathroom & Plumbing",
  "Smart-Home",
];

type PanelTab = "overview" | "equipment" | "controls";

export function ShowroomExperience() {
  const docVisible = useDocumentVisible();
  const [panelTab, setPanelTab] = useState<PanelTab>("overview");
  const [equipCategory, setEquipCategory] = useState<"All" | EquipmentCategory>("All");
  const [panelOpen, setPanelOpen] = useState(true);
  const [mobileExpanded, setMobileExpanded] = useState(false);

  const sceneMode = useShowroomStore((s) => s.sceneMode);
  const selectedFloor = useShowroomStore((s) => s.selectedFloor);
  const selectedApartmentId = useShowroomStore((s) => s.selectedApartmentId);
  const activeRoom = useShowroomStore((s) => s.activeRoom);
  const walkthroughMode = useShowroomStore((s) => s.walkthroughMode);
  const qualityProfile = useShowroomStore((s) => s.qualityProfile);

  const lightsOn = useShowroomStore((s) => s.lightsOn);
  const lightWarmth = useShowroomStore((s) => s.lightWarmth);
  const curtainsOpen = useShowroomStore((s) => s.curtainsOpen);
  const tvOn = useShowroomStore((s) => s.tvOn);
  const doorsOpen = useShowroomStore((s) => s.doorsOpen);
  const wardrobeOpen = useShowroomStore((s) => s.wardrobeOpen);
  const acOn = useShowroomStore((s) => s.acOn);
  const fanOn = useShowroomStore((s) => s.fanOn);
  const exhaustOn = useShowroomStore((s) => s.exhaustOn);
  const smartLockLocked = useShowroomStore((s) => s.smartLockLocked);
  const showResidents = useShowroomStore((s) => s.showResidents);

  const selectedEquipmentId = useShowroomStore((s) => s.selectedEquipmentId);
  const floorMaterial = useShowroomStore((s) => s.floorMaterial);
  const wallMaterial = useShowroomStore((s) => s.wallMaterial);
  const cabinetMaterial = useShowroomStore((s) => s.cabinetMaterial);
  const lightingMode = useShowroomStore((s) => s.lightingMode);
  const lightingPreset = useShowroomStore((s) => s.lightingPreset);

  const receptionLineIndex = useShowroomStore((s) => s.receptionLineIndex);
  const receptionAutoPlay = useShowroomStore((s) => s.receptionAutoPlay);
  const favorites = useShowroomStore((s) => s.favorites);

  const setSceneMode = useShowroomStore((s) => s.setSceneMode);
  const selectFloor = useShowroomStore((s) => s.selectFloor);
  const selectApartment = useShowroomStore((s) => s.selectApartment);
  const returnToFloor = useShowroomStore((s) => s.returnToFloor);
  const returnToTower = useShowroomStore((s) => s.returnToTower);
  const triggerCameraReset = useShowroomStore((s) => s.triggerCameraReset);
  const setActiveRoom = useShowroomStore((s) => s.setActiveRoom);
  const setWalkthroughMode = useShowroomStore((s) => s.setWalkthroughMode);
  const setQualityProfile = useShowroomStore((s) => s.setQualityProfile);

  const toggleLights = useShowroomStore((s) => s.toggleLights);
  const setLightWarmth = useShowroomStore((s) => s.setLightWarmth);
  const toggleCurtains = useShowroomStore((s) => s.toggleCurtains);
  const toggleTv = useShowroomStore((s) => s.toggleTv);
  const toggleDoors = useShowroomStore((s) => s.toggleDoors);
  const toggleWardrobe = useShowroomStore((s) => s.toggleWardrobe);
  const toggleAc = useShowroomStore((s) => s.toggleAc);
  const toggleFan = useShowroomStore((s) => s.toggleFan);
  const toggleExhaust = useShowroomStore((s) => s.toggleExhaust);
  const toggleSmartLock = useShowroomStore((s) => s.toggleSmartLock);
  const toggleShowResidents = useShowroomStore((s) => s.toggleShowResidents);

  const selectEquipment = useShowroomStore((s) => s.selectEquipment);
  const setFloorMaterial = useShowroomStore((s) => s.setFloorMaterial);
  const setWallMaterial = useShowroomStore((s) => s.setWallMaterial);
  const setCabinetMaterial = useShowroomStore((s) => s.setCabinetMaterial);
  const setLightingMode = useShowroomStore((s) => s.setLightingMode);
  const setReceptionLineIndex = useShowroomStore((s) => s.setReceptionLineIndex);
  const setReceptionAutoPlay = useShowroomStore((s) => s.setReceptionAutoPlay);
  const toggleFavorite = useShowroomStore((s) => s.toggleFavorite);

  useEffect(() => {
    setQualityProfile(detectHardwareQualityProfile());
    preloadHumanArchetypes([
      ...Object.values(SHOWROOM_RECEPTION_ROSTER),
      ...APARTMENT_LIFESTYLE_ROSTER,
    ]);
  }, [setQualityProfile]);

  useEffect(() => {
    if (sceneMode !== "reception" || !receptionAutoPlay) return;
    const timer = window.setInterval(() => {
      const state = useShowroomStore.getState();
      setReceptionLineIndex((state.receptionLineIndex + 1) % RECEPTION_DIALOGUE.length);
    }, 3800);
    return () => window.clearInterval(timer);
  }, [sceneMode, receptionAutoPlay, setReceptionLineIndex]);

  const activeUnit = useMemo(
    () => getApartmentById(selectedApartmentId ?? "0301") ?? BUILDING_CONFIG.floors[2].apartments[0],
    [selectedApartmentId],
  );
  const activeFloorCfg = useMemo(
    () => getFloorConfig(selectedFloor ?? activeUnit.floorNumber),
    [selectedFloor, activeUnit.floorNumber],
  );

  const unitEquipment = useMemo(
    () => getEquipmentForApartment(activeUnit.tier),
    [activeUnit.tier],
  );
  const filteredEquipment = useMemo(
    () =>
      equipCategory === "All"
        ? unitEquipment
        : unitEquipment.filter((e) => e.category === equipCategory),
    [unitEquipment, equipCategory],
  );
  const selectedEquipment = useMemo(
    () => getEquipmentById(selectedEquipmentId),
    [selectedEquipmentId],
  );

  const availableRooms = useMemo(
    () => APARTMENT_ROOMS.filter((r) => activeUnit.rooms.includes(r.id)),
    [activeUnit.rooms],
  );

  const currentDialogue = RECEPTION_DIALOGUE[receptionLineIndex % RECEPTION_DIALOGUE.length];
  const dpr = getCappedDpr(qualityProfile);
  const usePostFx = qualityProfile === "high" && sceneMode !== "reception";
  const isFav = favorites.includes(activeUnit.id);

  const handleToggleEquipmentAction = (action?: string) => {
    if (!action) return;
    if (action === "ac") toggleAc();
    else if (action === "fan") toggleFan();
    else if (action === "lights") toggleLights();
    else if (action === "tv") toggleTv();
    else if (action === "curtains") toggleCurtains();
    else if (action === "doors") toggleDoors();
    else if (action === "wardrobe") toggleWardrobe();
    else if (action === "exhaust") toggleExhaust();
    else if (action === "smartLock") toggleSmartLock();
  };

  const renderPanelContent = () => {
    if (sceneMode === "reception") {
      return (
        <div className="space-y-4">
          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-bronze-300">
              Concierge Consultation Lounge
            </p>
            <h2 className="mt-1 text-lg font-medium tracking-tight text-stone-50">
              Private Tower Presentation
            </h2>
            <p className="mt-1.5 text-xs leading-relaxed text-stone-300">
              Meet Ananya (Sales Director) and homebuyers Arjun &amp; Meera inside the ground-floor
              Calacatta marble reception lobby.
            </p>
          </div>

          <div className="space-y-2 border border-stone-50/15 bg-charcoal-900/75 p-3">
            <div className="flex items-center justify-between">
              <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-cyan-300">
                {currentDialogue.speaker}
              </span>
              <button
                type="button"
                onClick={() => setReceptionAutoPlay(!receptionAutoPlay)}
                className="font-mono text-[10px] uppercase tracking-[0.14em] text-stone-400 hover:text-stone-100"
              >
                {receptionAutoPlay ? "Pause" : "Auto"}
              </button>
            </div>
            <p className="text-xs leading-relaxed text-stone-100">&ldquo;{currentDialogue.line}&rdquo;</p>
            <div className="flex gap-1.5 pt-1">
              {RECEPTION_DIALOGUE.map((d, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => {
                    setReceptionAutoPlay(false);
                    setReceptionLineIndex(i);
                  }}
                  aria-label={`Dialogue line ${i + 1}`}
                  className={`h-1.5 flex-1 transition ${
                    i === receptionLineIndex ? "bg-bronze-400" : "bg-stone-50/20 hover:bg-stone-50/40"
                  }`}
                />
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setSceneMode("tower")}
              className="border border-bronze-400 bg-bronze-500/90 px-3 py-2 font-mono text-[10px] font-medium uppercase tracking-[0.15em] text-[#111317] hover:bg-bronze-400"
            >
              Inspect 5F Tower
            </button>
            <button
              type="button"
              onClick={() => selectApartment("0301")}
              className="border border-stone-50/20 bg-charcoal-800/80 px-3 py-2 font-mono text-[10px] uppercase tracking-[0.15em] text-stone-100 hover:border-bronze-400/60"
            >
              Enter Flat 0301
            </button>
          </div>
        </div>
      );
    }

    if (sceneMode === "tower") {
      return (
        <div className="space-y-4">
          {/* Floor Selector Strip (Floors 05 down to 01) */}
          <div>
            <div className="flex items-center justify-between">
              <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-bronze-300">
                {selectedFloor ? `Isolated Floor 0${selectedFloor}` : "Five-Story Residential Tower"}
              </p>
              {selectedFloor !== null && (
                <button
                  type="button"
                  onClick={() => selectFloor(null)}
                  className="font-mono text-[10px] uppercase tracking-[0.14em] text-cyan-300 hover:text-cyan-200"
                >
                  Full Tower ↺
                </button>
              )}
            </div>
            <h2 className="mt-1 text-base font-medium tracking-tight text-stone-50">
              {selectedFloor && activeFloorCfg
                ? activeFloorCfg.name
                : BUILDING_CONFIG.name}
            </h2>
            <p className="mt-1 text-[11px] leading-relaxed text-stone-300">
              {selectedFloor && activeFloorCfg
                ? activeFloorCfg.subtitle
                : "Click any level on the tower or below to smoothly slice upper stories away and inspect individual flat layouts."}
            </p>
          </div>

          <div className="space-y-1.5">
            {[...BUILDING_CONFIG.floors].reverse().map((fl) => {
              const active = selectedFloor === fl.floorNumber;
              return (
                <div
                  key={fl.floorNumber}
                  className={`border transition ${
                    active
                      ? "border-bronze-400 bg-charcoal-800/95"
                      : "border-stone-50/15 bg-charcoal-900/65 hover:border-stone-50/35"
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => selectFloor(active ? null : fl.floorNumber)}
                    className="flex w-full items-center justify-between px-3 py-2 text-left"
                  >
                    <div>
                      <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-bronze-300">
                        {fl.name}
                      </p>
                      <p className="mt-0.5 text-[11px] text-stone-300">
                        {fl.apartments.map((a) => `${a.code} (${a.tier})`).join(" · ")}
                      </p>
                    </div>
                    <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-cyan-300">
                      {active ? "Isolated" : "Select"}
                    </span>
                  </button>

                  {active && (
                    <div className="grid grid-cols-1 gap-2 border-t border-stone-50/10 p-2.5">
                      {fl.apartments.map((apt) => (
                        <div
                          key={apt.id}
                          className="border border-stone-50/12 bg-[#111317]/85 p-2.5"
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-bronze-300">
                                FLOOR {String(apt.floorNumber).padStart(2, "0")} — {apt.code.toUpperCase()}
                              </p>
                              <p className="mt-0.5 text-xs font-medium text-stone-50">{apt.type}</p>
                            </div>
                            <span className="font-mono text-[10px] text-cyan-300">
                              {apt.areaSqFt.toLocaleString()} sq.ft
                            </span>
                          </div>
                          <p className="mt-1 text-[11px] text-stone-400">
                            {apt.bedrooms} Bed · {apt.bathrooms} Bath · {apt.balconySqFt} sq.ft Balcony
                          </p>
                          <button
                            type="button"
                            onClick={() => selectApartment(apt.id)}
                            className="mt-2.5 w-full border border-bronze-400 bg-bronze-500 px-3 py-1.5 font-mono text-[10px] font-semibold uppercase tracking-[0.15em] text-[#111317] transition hover:bg-bronze-400"
                          >
                            Enter {apt.code} Interior →
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      );
    }

    // ── APARTMENT INTERIOR MODE ───────────────────────────────────────────────
    return (
      <div className="space-y-3.5">
        {/* Residence Identity Banner */}
        <div className="border-b border-stone-50/12 pb-3">
          <div className="flex items-center justify-between gap-2">
            <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-bronze-300">
              FLOOR {String(activeUnit.floorNumber).padStart(2, "0")} — {activeUnit.code.toUpperCase()}
            </p>
            <button
              type="button"
              onClick={() => toggleFavorite(activeUnit.id)}
              aria-label="Bookmark residence"
              className={`border px-2 py-0.5 font-mono text-[10px] uppercase tracking-[0.14em] transition ${
                isFav
                  ? "border-bronze-400 bg-bronze-500/20 text-bronze-300"
                  : "border-stone-50/15 text-stone-400 hover:text-stone-100"
              }`}
            >
              {isFav ? "Saved ★" : "Save ☆"}
            </button>
          </div>
          <h2 className="mt-1 text-base font-medium tracking-tight text-stone-50">
            {activeUnit.type}
          </h2>
          <p className="mt-0.5 text-[11px] text-stone-300">
            {activeUnit.areaSqFt.toLocaleString()} sq.ft ({activeUnit.carpetAreaSqM} m²) ·{" "}
            {activeUnit.bedrooms} Bed · {activeUnit.bathrooms} Bath · {activeUnit.balconySqFt} sq.ft Balcony
          </p>

          {/* Switch Flat on Same Floor */}
          {activeFloorCfg && (
            <div className="mt-2.5 flex gap-1.5">
              {activeFloorCfg.apartments.map((unit) => (
                <button
                  key={unit.id}
                  type="button"
                  onClick={() => selectApartment(unit.id)}
                  className={`flex-1 border py-1 font-mono text-[10px] uppercase tracking-[0.14em] transition ${
                    unit.id === activeUnit.id
                      ? "border-cyan-400/70 bg-cyan-500/15 text-cyan-200"
                      : "border-stone-50/15 bg-charcoal-900/60 text-stone-300 hover:border-stone-50/35"
                  }`}
                >
                  {unit.code} ({unit.tier})
                </button>
              ))}
            </div>
          )}
        </div>

        {/* 3 Floating Panel Tabs */}
        <div className="grid grid-cols-3 border border-stone-50/15 bg-charcoal-900/80 p-0.5">
          {[
            { id: "overview" as const, label: "Rooms & Plan" },
            { id: "equipment" as const, label: "Equipment" },
            { id: "controls" as const, label: "Finishes" },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setPanelTab(t.id)}
              className={`py-1.5 font-mono text-[10px] uppercase tracking-[0.12em] transition ${
                panelTab === t.id
                  ? "bg-bronze-500 font-semibold text-[#111317]"
                  : "text-stone-300 hover:text-stone-50"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {/* TAB 1: ROOMS, INTERACTIVE 2D PLAN & SPECS */}
        {panelTab === "overview" && (
          <div className="space-y-3">
            {/* Orbit vs First-Person WASD Walk */}
            <div className="flex items-center justify-between gap-2 border border-stone-50/12 bg-charcoal-900/70 px-2.5 py-1.5">
              <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-stone-300">
                Camera Nav
              </span>
              <div className="flex gap-1">
                {(["orbit", "walk"] as const).map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setWalkthroughMode(m)}
                    className={`border px-2 py-0.5 font-mono text-[9px] uppercase tracking-[0.14em] ${
                      walkthroughMode === m
                        ? "border-cyan-400/70 bg-cyan-500/20 text-cyan-200"
                        : "border-stone-50/15 text-stone-400 hover:text-stone-100"
                    }`}
                  >
                    {m === "orbit" ? "Orbit" : "WASD Walk"}
                  </button>
                ))}
              </div>
            </div>

            {/* Interactive SVG 2D Floor Plan synced live to 3D Camera */}
            <div className="border border-stone-50/12 bg-[#111317]/90 p-2">
              <div className="mb-1 flex items-center justify-between px-1">
                <span className="font-mono text-[9px] uppercase tracking-[0.16em] text-bronze-300">
                  Interactive Floor Plan
                </span>
                <span className="font-mono text-[9px] text-stone-400">
                  {activeUnit.facing}
                </span>
              </div>
              <svg viewBox="0 0 360 355" className="w-full">
                <rect x="6" y="6" width="348" height="344" fill="#12151c" stroke="#303644" strokeWidth="1.5" />
                {availableRooms
                  .filter((r) => r.id !== "overview")
                  .map((r) => {
                    const isAct = activeRoom === r.id;
                    return (
                      <g
                        key={r.id}
                        className="cursor-pointer"
                        onClick={() => setActiveRoom(r.id as RoomId)}
                      >
                        <rect
                          x={r.bounds2D.x}
                          y={r.bounds2D.y}
                          width={r.bounds2D.w}
                          height={r.bounds2D.h}
                          fill={isAct ? "rgba(212,175,122,0.22)" : "rgba(255,255,255,0.03)"}
                          stroke={isAct ? "#d4af7a" : "#3a4152"}
                          strokeWidth={isAct ? "1.8" : "1"}
                        />
                        <text
                          x={r.bounds2D.x + r.bounds2D.w / 2}
                          y={r.bounds2D.y + r.bounds2D.h / 2 + 3}
                          textAnchor="middle"
                          fill={isAct ? "#f7efe4" : "#9aa4b4"}
                          fontSize="8.5"
                          fontFamily="monospace"
                        >
                          {r.shortLabel}
                        </text>
                      </g>
                    );
                  })}
              </svg>
            </div>

            {/* Room Preset Buttons */}
            <div className="flex flex-wrap gap-1.5">
              {availableRooms.map((r) => (
                <button
                  key={r.id}
                  type="button"
                  onClick={() => setActiveRoom(r.id as RoomId)}
                  className={`border px-2.5 py-1 font-mono text-[9px] uppercase tracking-[0.13em] transition ${
                    activeRoom === r.id
                      ? "border-bronze-300 bg-bronze-500 font-semibold text-[#111317]"
                      : "border-stone-50/15 bg-charcoal-900/75 text-stone-200 hover:border-bronze-400/60"
                  }`}
                >
                  {r.shortLabel}
                </button>
              ))}
            </div>

            {/* Residence Spec Breakdown */}
            <div className="space-y-2 border border-stone-50/12 bg-charcoal-900/65 p-3 text-[11px] leading-relaxed text-stone-300">
              <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-bronze-300">
                Architectural Features
              </p>
              <p>{activeUnit.livingDetails}</p>
              <p className="text-stone-400">{activeUnit.kitchenSpecs}</p>
              <ul className="space-y-1 pt-1">
                {activeUnit.highlights.map((h) => (
                  <li key={h} className="flex items-center gap-2 text-stone-200">
                    <span className="h-1 w-1 rounded-full bg-cyan-300" />
                    <span>{h}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}

        {/* TAB 2: CLICKABLE EQUIPMENT & APPLIANCE INVENTORY */}
        {panelTab === "equipment" && (
          <div className="space-y-3">
            {/* Selected 3D Appliance Detail Card */}
            {selectedEquipment && (
              <div className="border border-cyan-400/50 bg-charcoal-900/95 p-3 shadow-lg">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="font-mono text-[9px] uppercase tracking-[0.16em] text-cyan-300">
                      {selectedEquipment.category} · {selectedEquipment.roomLabel}
                    </p>
                    <h3 className="mt-0.5 text-sm font-medium text-stone-50">
                      {selectedEquipment.name}
                    </h3>
                    <p className="text-[11px] text-bronze-300">{selectedEquipment.brandModel}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => selectEquipment(null)}
                    className="font-mono text-[10px] text-stone-400 hover:text-stone-100"
                  >
                    ✕
                  </button>
                </div>
                <div className="mt-2 space-y-1 text-[11px] text-stone-300">
                  <p>
                    <span className="text-stone-400">Install Location:</span> {selectedEquipment.location}
                  </p>
                  <p>
                    <span className="text-stone-400">Dimensions:</span> {selectedEquipment.dimensions}
                  </p>
                </div>
                <ul className="mt-2 space-y-1 border-t border-stone-50/10 pt-2 text-[11px] text-stone-300">
                  {selectedEquipment.specs.map((sp) => (
                    <li key={sp}>• {sp}</li>
                  ))}
                </ul>
                {selectedEquipment.toggleAction && (
                  <button
                    type="button"
                    onClick={() => handleToggleEquipmentAction(selectedEquipment.toggleAction)}
                    className="mt-2.5 w-full border border-cyan-400/60 bg-cyan-500/15 py-1.5 font-mono text-[10px] uppercase tracking-[0.14em] text-cyan-200 hover:bg-cyan-500/25"
                  >
                    Toggle {selectedEquipment.toggleAction.toUpperCase()} State
                  </button>
                )}
              </div>
            )}

            {/* Category Filter Pills */}
            <div className="flex flex-wrap gap-1">
              {EQUIPMENT_CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setEquipCategory(cat)}
                  className={`border px-2 py-0.5 font-mono text-[9px] uppercase tracking-[0.12em] ${
                    equipCategory === cat
                      ? "border-bronze-400 bg-bronze-500/25 text-bronze-200"
                      : "border-stone-50/15 text-stone-400 hover:text-stone-100"
                  }`}
                >
                  {cat === "Furniture & Furnishings"
                    ? "Furniture"
                    : cat === "Bathroom & Plumbing"
                      ? "Plumbing"
                      : cat}
                </button>
              ))}
            </div>

            {/* Equipment Inventory List */}
            <div className="space-y-1.5">
              {filteredEquipment.map((item) => {
                const isSel = selectedEquipmentId === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => selectEquipment(item.id)}
                    className={`flex w-full items-center justify-between gap-2 border px-2.5 py-2 text-left transition ${
                      isSel
                        ? "border-cyan-400/70 bg-cyan-500/15 text-stone-50"
                        : "border-stone-50/12 bg-charcoal-900/65 text-stone-200 hover:border-bronze-400/50"
                    }`}
                  >
                    <div>
                      <p className="text-[11px] font-medium leading-snug">{item.name}</p>
                      <p className="font-mono text-[9px] uppercase tracking-[0.12em] text-stone-400">
                        {item.roomLabel} · {item.dimensions}
                      </p>
                    </div>
                    <span className="shrink-0 font-mono text-[9px] uppercase tracking-[0.14em] text-bronze-300">
                      {isSel ? "Focused" : "Inspect"}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* TAB 3: ARCHITECTURAL FINISHES & SMART APPLIANCE CONTROLS */}
        {panelTab === "controls" && (
          <div className="space-y-3.5">
            {/* Live Smart Home & Appliance Toggles */}
            <div className="grid grid-cols-2 gap-1.5">
              {[
                { label: "LED Coves", active: lightsOn, onClick: toggleLights },
                { label: "VRV Air Cond.", active: acOn, onClick: toggleAc },
                { label: "BLDC Fans", active: fanOn, onClick: toggleFan },
                { label: "Curtains Open", active: curtainsOpen, onClick: toggleCurtains },
                { label: "65\" OLED TV", active: tvOn, onClick: toggleTv },
                { label: "Exhaust Hoods", active: exhaustOn, onClick: toggleExhaust },
                { label: "Doors Open", active: doorsOpen, onClick: toggleDoors },
                { label: "Glass Wardrobe", active: wardrobeOpen, onClick: toggleWardrobe },
                { label: smartLockLocked ? "Lock: Armed" : "Lock: Open", active: smartLockLocked, onClick: toggleSmartLock },
                { label: "Residents", active: showResidents, onClick: toggleShowResidents },
              ].map((ctrl) => (
                <button
                  key={ctrl.label}
                  type="button"
                  onClick={ctrl.onClick}
                  className={`border px-2 py-1.5 text-left font-mono text-[9px] uppercase tracking-[0.12em] transition ${
                    ctrl.active
                      ? "border-bronze-400/70 bg-bronze-500/20 text-bronze-200"
                      : "border-stone-50/15 bg-charcoal-900/70 text-stone-400"
                  }`}
                >
                  {ctrl.label}
                </button>
              ))}
            </div>

            {/* Warmth Kelvin Slider */}
            <div className="border border-stone-50/12 bg-charcoal-900/70 p-2.5">
              <div className="flex justify-between font-mono text-[9px] uppercase tracking-[0.14em] text-stone-300">
                <span>Color Temp</span>
                <span className="text-bronze-300">
                  {Math.round(4500 - lightWarmth * 2100)}K
                </span>
              </div>
              <input
                type="range"
                min={0}
                max={1}
                step={0.05}
                value={lightWarmth}
                onChange={(e) => setLightWarmth(Number(e.target.value))}
                className="mt-1.5 w-full accent-[#d4af7a]"
              />
            </div>

            {/* PBR Material Finish Selectors */}
            <div className="space-y-2.5 border border-stone-50/12 bg-charcoal-900/70 p-2.5">
              <div>
                <p className="mb-1 font-mono text-[9px] uppercase tracking-[0.14em] text-bronze-300">
                  Floor Material
                </p>
                <div className="grid grid-cols-2 gap-1">
                  {(
                    [
                      ["parquetFloor", "European Oak"],
                      ["whiteMarble", "Calacatta Gold"],
                      ["marbleTile", "Porcelain Tile"],
                      ["granite", "Honed Basalt"],
                    ] as [FloorMaterialId, string][]
                  ).map(([id, label]) => (
                    <button
                      key={id}
                      type="button"
                      onClick={() => setFloorMaterial(id)}
                      className={`border px-2 py-1 font-mono text-[9px] uppercase ${
                        floorMaterial === id
                          ? "border-cyan-400 bg-cyan-500/20 text-cyan-200"
                          : "border-stone-50/12 text-stone-400 hover:text-stone-100"
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <p className="mb-1 font-mono text-[9px] uppercase tracking-[0.14em] text-bronze-300">
                  Interior Wall Finish
                </p>
                <div className="grid grid-cols-2 gap-1">
                  {(
                    [
                      ["plaster", "Lime Plaster"],
                      ["whiteMarble", "Calacatta Slab"],
                      ["concrete", "Formwork Concrete"],
                      ["travertine", "Travertine"],
                    ] as [WallMaterialId, string][]
                  ).map(([id, label]) => (
                    <button
                      key={id}
                      type="button"
                      onClick={() => setWallMaterial(id)}
                      className={`border px-2 py-1 font-mono text-[9px] uppercase ${
                        wallMaterial === id
                          ? "border-cyan-400 bg-cyan-500/20 text-cyan-200"
                          : "border-stone-50/12 text-stone-400 hover:text-stone-100"
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <p className="mb-1 font-mono text-[9px] uppercase tracking-[0.14em] text-bronze-300">
                  Millwork &amp; Joinery
                </p>
                <div className="grid grid-cols-3 gap-1">
                  {(
                    [
                      ["walnut", "Walnut"],
                      ["smokedWalnut", "Smoked"],
                      ["oak", "Oak"],
                    ] as [CabinetMaterialId, string][]
                  ).map(([id, label]) => (
                    <button
                      key={id}
                      type="button"
                      onClick={() => setCabinetMaterial(id)}
                      className={`border px-2 py-1 font-mono text-[9px] uppercase ${
                        cabinetMaterial === id
                          ? "border-cyan-400 bg-cyan-500/20 text-cyan-200"
                          : "border-stone-50/12 text-stone-400 hover:text-stone-100"
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="relative h-screen w-full overflow-hidden bg-[#111317] pt-16 text-stone-50 select-none">
      {/* FULL-BLEED 3D ARCHITECTURAL CANVAS */}
      <div className="relative h-full w-full">
        <Canvas
          shadows={qualityProfile !== "performance"}
          dpr={dpr}
          frameloop={docVisible ? "always" : "never"}
          camera={{ position: [24.5, 13.5, 31.5], fov: 44, near: 0.15, far: 260 }}
          gl={{
            antialias: qualityProfile !== "performance",
            powerPreference: "high-performance",
            toneMapping: usePostFx ? THREE.NoToneMapping : THREE.ACESFilmicToneMapping,
          }}
        >
          <Suspense fallback={null}>
            {sceneMode === "reception" && (
              <ReceptionScene activeActor={currentDialogue.actor} lighting={lightingPreset} />
            )}
            {sceneMode === "tower" && <Tower5Interactive lighting={lightingPreset} />}
            {sceneMode === "apartment" && (
              <ApartmentWalkthroughScene lighting={lightingPreset} />
            )}
          </Suspense>

          {usePostFx && (
            <EffectComposer multisampling={0}>
              <Bloom
                intensity={lightingMode === "night" ? 0.25 : 0.11}
                luminanceThreshold={1.28}
                luminanceSmoothing={0.35}
                mipmapBlur
              />
            </EffectComposer>
          )}

          <AdaptivePerformanceMonitor
            profile={qualityProfile}
            onDowngrade={setQualityProfile}
          />
        </Canvas>
      </div>

      {/* TOP FLOATING BREADCRUMB & SCENE/LIGHTING BAR */}
      <div className="pointer-events-none absolute inset-x-3 top-20 z-20 flex flex-wrap items-center justify-between gap-2 md:inset-x-6">
        {/* Left: Breadcrumbs + Navigation Back Actions */}
        <div className="pointer-events-auto flex flex-wrap items-center gap-1.5 border border-stone-50/15 bg-[#111317]/82 px-3 py-1.5 backdrop-blur-md">
          <button
            type="button"
            onClick={returnToTower}
            className="font-mono text-[10px] uppercase tracking-[0.16em] text-bronze-300 hover:text-bronze-200"
          >
            Incredoo Tower
          </button>

          {selectedFloor !== null && sceneMode !== "reception" && (
            <>
              <span className="text-stone-500">/</span>
              <button
                type="button"
                onClick={returnToFloor}
                className="font-mono text-[10px] uppercase tracking-[0.15em] text-stone-200 hover:text-bronze-300"
              >
                Floor {String(selectedFloor).padStart(2, "0")}
              </button>
            </>
          )}

          {sceneMode === "apartment" && (
            <>
              <span className="text-stone-500">/</span>
              <button
                type="button"
                onClick={() => setActiveRoom("overview")}
                className="font-mono text-[10px] uppercase tracking-[0.15em] text-cyan-300 hover:text-cyan-200"
              >
                {activeUnit.code}
              </button>
              {activeRoom !== "overview" && (
                <>
                  <span className="text-stone-500">/</span>
                  <span className="font-mono text-[10px] uppercase tracking-[0.15em] text-stone-300">
                    {APARTMENT_ROOMS.find((r) => r.id === activeRoom)?.shortLabel}
                  </span>
                </>
              )}
              {selectedEquipment && (
                <>
                  <span className="text-stone-500">/</span>
                  <span className="max-w-[140px] truncate font-mono text-[10px] uppercase tracking-[0.12em] text-bronze-300">
                    {selectedEquipment.name}
                  </span>
                </>
              )}
            </>
          )}

          <div className="ml-2 flex items-center gap-1 border-l border-stone-50/15 pl-2">
            {sceneMode === "apartment" && (
              <button
                type="button"
                onClick={returnToFloor}
                className="border border-stone-50/15 px-2 py-0.5 font-mono text-[9px] uppercase tracking-[0.12em] text-stone-200 hover:border-bronze-400"
              >
                ← Floor
              </button>
            )}
            <button
              type="button"
              onClick={triggerCameraReset}
              className="border border-stone-50/15 px-2 py-0.5 font-mono text-[9px] uppercase tracking-[0.12em] text-stone-200 hover:border-cyan-400"
            >
              Reset View
            </button>
          </div>
        </div>

        {/* Right: Mode + Day/Dusk/Night Switcher + Panel Toggle */}
        <div className="pointer-events-auto flex flex-wrap items-center gap-2">
          {/* Scene Switcher */}
          <div className="flex border border-stone-50/15 bg-[#111317]/82 p-0.5 backdrop-blur-md">
            {(
              [
                { id: "tower" as const, label: "Tower" },
                { id: "apartment" as const, label: "Interior" },
                { id: "reception" as const, label: "Lobby" },
              ] as const
            ).map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => setSceneMode(s.id)}
                className={`px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.14em] transition ${
                  sceneMode === s.id
                    ? "bg-bronze-500 font-semibold text-[#111317]"
                    : "text-stone-300 hover:text-stone-50"
                }`}
              >
                {s.label}
              </button>
            ))}
          </div>

          {/* 3 Architectural Atmosphere Modes: Day / Dusk / Night */}
          <div className="flex border border-stone-50/15 bg-[#111317]/82 p-0.5 backdrop-blur-md">
            {(["day", "dusk", "night"] as LightingMode[]).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => setLightingMode(m)}
                className={`px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.14em] transition ${
                  lightingMode === m
                    ? "border-b border-cyan-300 bg-charcoal-800 font-semibold text-cyan-200"
                    : "text-stone-400 hover:text-stone-100"
                }`}
              >
                {m}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => setPanelOpen((v) => !v)}
            className="hidden border border-stone-50/15 bg-[#111317]/85 px-2.5 py-1.5 font-mono text-[10px] uppercase tracking-[0.14em] text-bronze-300 backdrop-blur-md hover:border-bronze-400 md:inline-flex"
          >
            {panelOpen ? "Hide Panel" : "Show Panel"}
          </button>
        </div>
      </div>

      {/* DESKTOP FLOATING SIDE PANEL (right-aligned, leaves main 3D composition clean) */}
      {panelOpen && (
        <aside className="pointer-events-auto absolute bottom-5 right-6 top-32 z-20 hidden w-[348px] flex-col overflow-hidden border border-stone-50/15 bg-[#111317]/86 shadow-2xl backdrop-blur-md md:flex">
          <div className="flex-1 overflow-y-auto p-4">{renderPanelContent()}</div>
        </aside>
      )}

      {/* MOBILE RESPONSIVE BOTTOM SHEET */}
      <div className="pointer-events-auto absolute inset-x-2 bottom-2 z-20 border border-stone-50/15 bg-[#111317]/92 backdrop-blur-md md:hidden">
        <button
          type="button"
          onClick={() => setMobileExpanded((v) => !v)}
          className="flex w-full items-center justify-between px-3.5 py-2.5 text-left"
        >
          <div>
            <p className="font-mono text-[9px] uppercase tracking-[0.16em] text-bronze-300">
              {sceneMode === "apartment"
                ? `Floor 0${activeUnit.floorNumber} · ${activeUnit.code}`
                : sceneMode === "reception"
                  ? "Concierge Lobby"
                  : selectedFloor
                    ? `Floor 0${selectedFloor} Isolated`
                    : "5-Story Tower · Tap to Explore"}
            </p>
            <p className="text-xs font-medium text-stone-100">
              {sceneMode === "apartment"
                ? selectedEquipment?.name ??
                  APARTMENT_ROOMS.find((r) => r.id === activeRoom)?.label ??
                  activeUnit.type
                : "Floors, Flats & Appliances"}
            </p>
          </div>
          <span className="border border-stone-50/20 px-2 py-0.5 font-mono text-[9px] uppercase tracking-[0.14em] text-cyan-300">
            {mobileExpanded ? "Close ▾" : "Details ▴"}
          </span>
        </button>

        {mobileExpanded && (
          <div className="max-h-[54vh] overflow-y-auto border-t border-stone-50/12 p-3.5">
            {renderPanelContent()}
          </div>
        )}
      </div>
    </div>
  );
}
