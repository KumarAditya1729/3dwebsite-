"use client";

import { create } from "zustand";
import {
  getApartmentById,
  type BuildingSelectorId,
  type RoomId,
} from "@/data/showroom";
import type { LightingPresetId } from "@/components/three/proceduralTextures";

export type SceneMode = "tower" | "apartment" | "reception";
export type FloorMaterialId = "parquetFloor" | "whiteMarble" | "marbleTile" | "granite";
export type WallMaterialId = "plaster" | "whiteMarble" | "concrete" | "travertine";
export type CabinetMaterialId = "walnut" | "smokedWalnut" | "oak";
export type QualityProfile = "high" | "balanced" | "performance";
export type LightingMode = "day" | "dusk" | "night";

const MODE_TO_PRESET: Record<LightingMode, LightingPresetId> = {
  day: "afternoon",
  dusk: "golden",
  night: "night",
};

const PRESET_TO_MODE: Record<LightingPresetId, LightingMode> = {
  morning: "day",
  afternoon: "day",
  golden: "dusk",
  night: "night",
};

interface ShowroomState {
  sceneMode: SceneMode;
  activeBuilding: BuildingSelectorId;
  selectedFloor: number | null;
  hoveredFloor: number | null;
  selectedApartmentId: string | null;
  activeRoom: RoomId;
  walkthroughMode: "orbit" | "walk";
  qualityProfile: QualityProfile;

  // Interactive apartment controls & real-world appliance states
  lightsOn: boolean;
  lightWarmth: number; // 0 (4500K neutral) -> 1 (2400K candle)
  lightBrightness: number; // 0.3 -> 1.8
  curtainsOpen: boolean;
  tvOn: boolean;
  doorsOpen: boolean;
  wardrobeOpen: boolean;
  acOn: boolean;
  fanOn: boolean;
  exhaustOn: boolean;
  smartLockLocked: boolean;
  showResidents: boolean;

  // Equipment & material selection
  selectedEquipmentId: string | null;
  hoveredEquipmentId: string | null;
  floorMaterial: FloorMaterialId;
  wallMaterial: WallMaterialId;
  cabinetMaterial: CabinetMaterialId;
  lightingMode: LightingMode;
  lightingPreset: LightingPresetId;
  inspectedObject: string | null;

  // Camera reset trigger
  cameraResetNonce: number;

  // Reception dialogue
  receptionLineIndex: number;
  receptionAutoPlay: boolean;

  // Saved units
  favorites: string[];

  // Actions
  setSceneMode: (mode: SceneMode) => void;
  setActiveBuilding: (building: BuildingSelectorId) => void;
  selectFloor: (floor: number | null) => void;
  setHoveredFloor: (floor: number | null) => void;
  selectApartment: (apartmentId: string) => void;
  returnToFloor: () => void;
  returnToTower: () => void;
  triggerCameraReset: () => void;
  setActiveRoom: (room: RoomId) => void;
  setWalkthroughMode: (mode: "orbit" | "walk") => void;
  setQualityProfile: (profile: QualityProfile) => void;

  toggleLights: () => void;
  setLightWarmth: (warmth: number) => void;
  setLightBrightness: (brightness: number) => void;
  toggleCurtains: () => void;
  toggleTv: () => void;
  toggleDoors: () => void;
  toggleWardrobe: () => void;
  toggleAc: () => void;
  toggleFan: () => void;
  toggleExhaust: () => void;
  toggleSmartLock: () => void;
  toggleShowResidents: () => void;

  selectEquipment: (equipmentId: string | null) => void;
  setHoveredEquipment: (equipmentId: string | null) => void;
  setFloorMaterial: (mat: FloorMaterialId) => void;
  setWallMaterial: (mat: WallMaterialId) => void;
  setCabinetMaterial: (mat: CabinetMaterialId) => void;
  setLightingMode: (mode: LightingMode) => void;
  setLightingPreset: (preset: LightingPresetId) => void;
  setInspectedObject: (name: string | null) => void;
  setReceptionLineIndex: (index: number) => void;
  setReceptionAutoPlay: (auto: boolean) => void;
  toggleFavorite: (apartmentId: string) => void;
}

export const useShowroomStore = create<ShowroomState>((set) => ({
  sceneMode: "tower",
  activeBuilding: "incredoo-tower",
  selectedFloor: null,
  hoveredFloor: null,
  selectedApartmentId: "0301",
  activeRoom: "overview",
  walkthroughMode: "orbit",
  qualityProfile: "high",

  lightsOn: true,
  lightWarmth: 0.72,
  lightBrightness: 1.0,
  curtainsOpen: true,
  tvOn: true,
  doorsOpen: true,
  wardrobeOpen: false,
  acOn: true,
  fanOn: true,
  exhaustOn: false,
  smartLockLocked: true,
  showResidents: true,

  selectedEquipmentId: null,
  hoveredEquipmentId: null,
  floorMaterial: "parquetFloor",
  wallMaterial: "plaster",
  cabinetMaterial: "walnut",
  lightingMode: "day",
  lightingPreset: "afternoon",
  inspectedObject: null,

  cameraResetNonce: 0,

  receptionLineIndex: 0,
  receptionAutoPlay: true,

  favorites: ["0301", "0501"],

  setSceneMode: (sceneMode) => set({ sceneMode }),
  setActiveBuilding: (activeBuilding) => set({ activeBuilding }),

  selectFloor: (selectedFloor) =>
    set((state) => ({
      selectedFloor,
      selectedApartmentId:
        selectedFloor !== null
          ? `${String(selectedFloor).padStart(2, "0")}01`
          : state.selectedApartmentId,
      selectedEquipmentId: null,
    })),

  setHoveredFloor: (hoveredFloor) => set({ hoveredFloor }),

  selectApartment: (apartmentId) =>
    set(() => {
      const unit = getApartmentById(apartmentId);
      return {
        selectedApartmentId: apartmentId,
        selectedFloor: unit ? unit.floorNumber : Number.parseInt(apartmentId.slice(0, 2), 10) || 3,
        sceneMode: "apartment",
        activeRoom: "overview",
        walkthroughMode: "orbit",
        selectedEquipmentId: null,
        inspectedObject: null,
      };
    }),

  returnToFloor: () =>
    set((state) => ({
      sceneMode: "tower",
      selectedFloor:
        state.selectedFloor ??
        (state.selectedApartmentId
          ? Number.parseInt(state.selectedApartmentId.slice(0, 2), 10) || 3
          : 3),
      selectedEquipmentId: null,
      inspectedObject: null,
    })),

  returnToTower: () =>
    set({
      sceneMode: "tower",
      selectedFloor: null,
      selectedEquipmentId: null,
      inspectedObject: null,
      walkthroughMode: "orbit",
      cameraResetNonce: Date.now(),
    }),

  triggerCameraReset: () =>
    set({
      selectedEquipmentId: null,
      cameraResetNonce: Date.now(),
    }),

  setActiveRoom: (activeRoom) =>
    set({
      activeRoom,
      selectedEquipmentId: null,
    }),

  setWalkthroughMode: (walkthroughMode) => set({ walkthroughMode }),
  setQualityProfile: (qualityProfile) => set({ qualityProfile }),

  toggleLights: () => set((s) => ({ lightsOn: !s.lightsOn })),
  setLightWarmth: (lightWarmth) => set({ lightWarmth }),
  setLightBrightness: (lightBrightness) => set({ lightBrightness }),
  toggleCurtains: () => set((s) => ({ curtainsOpen: !s.curtainsOpen })),
  toggleTv: () => set((s) => ({ tvOn: !s.tvOn })),
  toggleDoors: () => set((s) => ({ doorsOpen: !s.doorsOpen })),
  toggleWardrobe: () => set((s) => ({ wardrobeOpen: !s.wardrobeOpen })),
  toggleAc: () => set((s) => ({ acOn: !s.acOn })),
  toggleFan: () => set((s) => ({ fanOn: !s.fanOn })),
  toggleExhaust: () => set((s) => ({ exhaustOn: !s.exhaustOn })),
  toggleSmartLock: () => set((s) => ({ smartLockLocked: !s.smartLockLocked })),
  toggleShowResidents: () => set((s) => ({ showResidents: !s.showResidents })),

  selectEquipment: (selectedEquipmentId) =>
    set(() => {
      if (!selectedEquipmentId) {
        return { selectedEquipmentId: null, inspectedObject: null };
      }
      return {
        selectedEquipmentId,
        walkthroughMode: "orbit",
        inspectedObject: selectedEquipmentId,
      };
    }),

  setHoveredEquipment: (hoveredEquipmentId) => set({ hoveredEquipmentId }),
  setFloorMaterial: (floorMaterial) => set({ floorMaterial }),
  setWallMaterial: (wallMaterial) => set({ wallMaterial }),
  setCabinetMaterial: (cabinetMaterial) => set({ cabinetMaterial }),

  setLightingMode: (lightingMode) =>
    set({
      lightingMode,
      lightingPreset: MODE_TO_PRESET[lightingMode],
      lightsOn: lightingMode === "night" || lightingMode === "dusk" ? true : true,
    }),

  setLightingPreset: (lightingPreset) =>
    set({
      lightingPreset,
      lightingMode: PRESET_TO_MODE[lightingPreset] ?? "day",
    }),

  setInspectedObject: (inspectedObject) => set({ inspectedObject }),
  setReceptionLineIndex: (receptionLineIndex) => set({ receptionLineIndex }),
  setReceptionAutoPlay: (receptionAutoPlay) => set({ receptionAutoPlay }),

  toggleFavorite: (apartmentId) =>
    set((s) => ({
      favorites: s.favorites.includes(apartmentId)
        ? s.favorites.filter((id) => id !== apartmentId)
        : [...s.favorites, apartmentId],
    })),
}));
