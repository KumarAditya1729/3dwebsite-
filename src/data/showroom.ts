import { z } from "zod";

export const ApartmentTierSchema = z.enum(["2BHK", "3BHK", "PENTHOUSE"]);
export type ApartmentTier = z.infer<typeof ApartmentTierSchema>;

export const ApartmentTypeSchema = z.enum([
  "2 BHK Luxury Residence",
  "3 BHK Premium Residence",
  "3 BHK Terrace Penthouse",
  "4 BHK Sky Penthouse",
]);
export type ApartmentType = z.infer<typeof ApartmentTypeSchema>;

export const APARTMENT_ROOMS = [
  {
    id: "overview" as const,
    label: "Aerial Plan",
    shortLabel: "Overview",
    cameraPos: [1.8, 13.4, 14.8] as [number, number, number],
    target: [1.8, 0.65, 0.25] as [number, number, number],
    fov: 42,
    bounds2D: { x: 0, y: 0, w: 360, h: 360 },
  },
  {
    id: "foyer" as const,
    label: "Entrance Foyer",
    shortLabel: "Foyer",
    cameraPos: [0.45, 1.58, -2.05] as [number, number, number],
    target: [0.0, 1.32, -5.25] as [number, number, number],
    fov: 45,
    bounds2D: { x: 144, y: 12, w: 41, h: 66 },
  },
  {
    id: "living" as const,
    label: "Living Room",
    shortLabel: "Living",
    cameraPos: [-2.1, 1.52, 5.08] as [number, number, number],
    target: [-6.4, 1.12, 2.55] as [number, number, number],
    fov: 46,
    bounds2D: { x: 12, y: 175, w: 130, h: 112 },
  },
  {
    id: "dining" as const,
    label: "Dining Area",
    shortLabel: "Dining",
    cameraPos: [-2.05, 1.56, 1.65] as [number, number, number],
    target: [-5.65, 0.98, -0.85] as [number, number, number],
    fov: 44,
    bounds2D: { x: 12, y: 108, w: 132, h: 65 },
  },
  {
    id: "kitchen" as const,
    label: "Modular Kitchen",
    shortLabel: "Kitchen",
    cameraPos: [-2.35, 1.54, -1.75] as [number, number, number],
    target: [-6.05, 1.08, -4.65] as [number, number, number],
    fov: 45,
    bounds2D: { x: 12, y: 12, w: 130, h: 94 },
  },
  {
    id: "master_bedroom" as const,
    label: "Master Bedroom",
    shortLabel: "Master Bed",
    cameraPos: [2.55, 1.5, 5.05] as [number, number, number],
    target: [7.0, 1.02, 3.3] as [number, number, number],
    fov: 46,
    bounds2D: { x: 222, y: 196, w: 126, h: 92 },
  },
  {
    id: "bedroom_2" as const,
    label: "Bedroom 2",
    shortLabel: "Bedroom 2",
    cameraPos: [5.15, 1.52, -2.05] as [number, number, number],
    target: [7.35, 1.02, -4.3] as [number, number, number],
    fov: 45,
    bounds2D: { x: 256, y: 12, w: 92, h: 94 },
  },
  {
    id: "bedroom_3" as const,
    label: "Bedroom 3 & Study",
    shortLabel: "Bedroom 3",
    cameraPos: [5.1, 1.5, 1.15] as [number, number, number],
    target: [7.05, 1.04, -0.45] as [number, number, number],
    fov: 45,
    bounds2D: { x: 256, y: 108, w: 92, h: 86 },
  },
  {
    id: "master_bath" as const,
    label: "Master Bathroom",
    shortLabel: "Master Bath",
    cameraPos: [3.62, 1.48, 2.18] as [number, number, number],
    target: [2.75, 1.08, 0.45] as [number, number, number],
    fov: 48,
    bounds2D: { x: 185, y: 138, w: 69, h: 56 },
  },
  {
    id: "common_bath" as const,
    label: "Common Bathroom",
    shortLabel: "C. Bath",
    cameraPos: [3.28, 1.48, -3.22] as [number, number, number],
    target: [3.15, 1.08, -4.95] as [number, number, number],
    fov: 48,
    bounds2D: { x: 187, y: 12, w: 67, h: 66 },
  },
  {
    id: "balcony" as const,
    label: "Sky Balcony",
    shortLabel: "Balcony",
    cameraPos: [-6.1, 1.56, 7.3] as [number, number, number],
    target: [1.2, 1.12, 6.7] as [number, number, number],
    fov: 48,
    bounds2D: { x: 12, y: 292, w: 336, h: 54 },
  },
] as const;

export type RoomId = (typeof APARTMENT_ROOMS)[number]["id"];

export interface ApartmentUnit {
  id: string;
  wing: 1 | 2;
  floorNumber: number;
  code: string;
  name: string;
  type: ApartmentType;
  tier: ApartmentTier;
  bedrooms: number;
  bathrooms: number;
  areaSqFt: number;
  carpetAreaSqM: number;
  balconySqFt: number;
  priceDisplay: string;
  facing: string;
  status: "Available" | "Featured Residence" | "Penthouse Collection";
  highlights: string[];
  rooms: RoomId[];
  livingDetails: string;
  kitchenSpecs: string;
  interiorFeatures: string[];
  smartFeatures: string[];
}

export interface FloorConfig {
  floorNumber: number;
  name: string;
  shortName: string;
  subtitle: string;
  elevationY: number;
  slabHeight: number;
  floorToFloor: number;
  apartments: ApartmentUnit[];
}

export interface BuildingConfig {
  id: string;
  name: string;
  tagline: string;
  totalFloors: number;
  widthMeters: number;
  depthMeters: number;
  podiumHeight: number;
  crownHeight: number;
  floors: FloorConfig[];
}

const FLOOR_DEFS: Array<{
  floorNumber: number;
  name: string;
  shortName: string;
  subtitle: string;
  elevationY: number;
  floorToFloor: number;
}> = [
  {
    floorNumber: 1,
    name: "Floor 01 — Ground Floor",
    shortName: "Floor 01",
    subtitle: "Arrival Lobby Level · Garden Wing Residences",
    elevationY: 0.0,
    floorToFloor: 4.2,
  },
  {
    floorNumber: 2,
    name: "Floor 02 — First Floor",
    shortName: "Floor 02",
    subtitle: "Canopy Terrace Level · Tree-Line Aspect",
    elevationY: 4.2,
    floorToFloor: 3.6,
  },
  {
    floorNumber: 3,
    name: "Floor 03 — Second Floor",
    shortName: "Floor 03",
    subtitle: "Signature Horizon Level · Open Salon Suites",
    elevationY: 7.8,
    floorToFloor: 3.6,
  },
  {
    floorNumber: 4,
    name: "Floor 04 — Third Floor",
    shortName: "Floor 04",
    subtitle: "High Skyline Level · Acoustic Triple Glazing",
    elevationY: 11.4,
    floorToFloor: 3.6,
  },
  {
    floorNumber: 5,
    name: "Floor 05 — Fourth Floor",
    shortName: "Floor 05",
    subtitle: "Crown Penthouse Level · Deep Sky Decks",
    elevationY: 15.0,
    floorToFloor: 3.9,
  },
];

function createFloorApartments(floorNumber: number): ApartmentUnit[] {
  const isPenthouse = floorNumber === 5;
  const fStr = String(floorNumber).padStart(2, "0");

  const unit01: ApartmentUnit = {
    id: `${fStr}01`,
    wing: 1,
    floorNumber,
    code: `Flat ${fStr}01`,
    name: isPenthouse ? `Flat ${fStr}01 · Sky Penthouse` : `Flat ${fStr}01 · West Residence`,
    type: isPenthouse ? "4 BHK Sky Penthouse" : "3 BHK Premium Residence",
    tier: isPenthouse ? "PENTHOUSE" : "3BHK",
    bedrooms: isPenthouse ? 4 : 3,
    bathrooms: isPenthouse ? 3 : 2,
    areaSqFt: isPenthouse ? 2346 : 2002,
    carpetAreaSqM: isPenthouse ? 218 : 186,
    balconySqFt: isPenthouse ? 385 : 245,
    priceDisplay: isPenthouse ? "INR 6.45 Cr" : `INR ${(3.85 + floorNumber * 0.16).toFixed(2)} Cr`,
    facing: "South-West Sunset & Garden Aspect",
    status: isPenthouse ? "Penthouse Collection" : floorNumber === 3 ? "Featured Residence" : "Available",
    highlights: [
      isPenthouse ? "4 Bedrooms + Study Alcove" : "3 Bedrooms + Architect Study",
      "6.8m Living Salon + Dining",
      "Calacatta Gold Modular Kitchen",
      "Full-Length Sky Balcony",
    ],
    rooms: [
      "overview",
      "foyer",
      "living",
      "dining",
      "kitchen",
      "master_bedroom",
      "bedroom_2",
      "bedroom_3",
      "master_bath",
      "common_bath",
      "balcony",
    ],
    livingDetails:
      "6.8m triple-aspect salon anchored by fluted American walnut media wall, custom L-sectional upholstery, 65\" OLED display, and frameless south sliding glass.",
    kitchenSpecs:
      "Modular smoked-walnut cabinetry paired with monolithic Calacatta Gold marble island, 4-zone induction hob, canopy chimney, built-in convection oven, microwave, French-door refrigerator, UV+RO purifier, and integrated dishwasher.",
    interiorFeatures: [
      "Wide-plank brushed European oak flooring & honed stone bath wet zones",
      "Recessed 2700K architectural cove lighting with track accent spots",
      "Triple-glazed low-E solar acoustic curtain wall with sheer pleated linen drapes",
      "Custom walnut floor-to-ceiling wardrobes & solid flush acoustic doors",
    ],
    smartFeatures: [
      "Biometric + PIN Mortise Smart Door Lock & HD Video Doorbell",
      "Multi-zone Smart Touch Glass Switches & Climate Thermostat",
      "Occupied-zone PIR Motion Sensor & Ceiling Smoke Detector",
      "Perimeter HD Security Dome & Scene Lighting Presets (Day/Dusk/Night)",
    ],
  };

  const unit02: ApartmentUnit = {
    id: `${fStr}02`,
    wing: 2,
    floorNumber,
    code: `Flat ${fStr}02`,
    name: isPenthouse ? `Flat ${fStr}02 · Terrace Penthouse` : `Flat ${fStr}02 · East Residence`,
    type: isPenthouse ? "3 BHK Terrace Penthouse" : "2 BHK Luxury Residence",
    tier: isPenthouse ? "PENTHOUSE" : "2BHK",
    bedrooms: isPenthouse ? 3 : 2,
    bathrooms: 2,
    areaSqFt: isPenthouse ? 2002 : 1485,
    carpetAreaSqM: isPenthouse ? 186 : 138,
    balconySqFt: isPenthouse ? 320 : 185,
    priceDisplay: isPenthouse ? "INR 5.40 Cr" : `INR ${(2.95 + floorNumber * 0.14).toFixed(2)} Cr`,
    facing: "South-East Morning Sun & Boulevard",
    status: isPenthouse ? "Penthouse Collection" : "Available",
    highlights: [
      isPenthouse ? "3 Bedrooms + Terrace Lounge" : "2 Bedrooms + En-Suite Dressing",
      "Open Living & 6-Seater Dining",
      "Calacatta Kitchen & Utility",
      "Laminated Glass Balcony",
    ],
    rooms: isPenthouse
      ? [
          "overview",
          "foyer",
          "living",
          "dining",
          "kitchen",
          "master_bedroom",
          "bedroom_2",
          "bedroom_3",
          "master_bath",
          "common_bath",
          "balcony",
        ]
      : [
          "overview",
          "foyer",
          "living",
          "dining",
          "kitchen",
          "master_bedroom",
          "bedroom_2",
          "master_bath",
          "common_bath",
          "balcony",
        ],
    livingDetails:
      "Bright South-East salon featuring cantilevered sliding glass doors, walnut feature joinery, designer pendant lighting, and direct sky balcony connection.",
    kitchenSpecs:
      isPenthouse
        ? "Full L-shaped modular kitchen with Calacatta marble waterfall island, built-in oven, microwave, French-door refrigerator, induction hob, chimney, purifier, and integrated dishwasher."
        : "Streamlined Calacatta marble counter & peninsula island, French-door refrigerator, 4-zone induction hob, canopy chimney, built-in microwave & oven, UV+RO water purifier, and front-load laundry niche.",
    interiorFeatures: [
      "Engineered European oak flooring & porcelain wet-zone stonework",
      "2700K indirect perimeter ceiling coves with dimmable scene relays",
      "Soft-close floor-to-ceiling wardrobes with illuminated glass vitrines",
      "Laminated safety glass balcony railing with teak outdoor seating",
    ],
    smartFeatures: [
      "Biometric Smart Entry Lock & Reception Video Doorbell",
      "Touch Capacitive Smart Wall Switches & Zone Thermostat",
      "Entrance PIR Motion Sensor & Ceiling Optical Smoke Detector",
    ],
  };

  return [unit01, unit02];
}

export const BUILDING_CONFIG: BuildingConfig = {
  id: "incredoo-tower",
  name: "Incredoo Residences — 5-Story Architectural Tower",
  tagline: "Bespoke 5-Floor Reinforced Concrete & Low-Iron Glass Residential Development",
  totalFloors: 5,
  widthMeters: 29.0,
  depthMeters: 16.4,
  podiumHeight: 0.45,
  crownHeight: 3.1,
  floors: FLOOR_DEFS.map((f) => ({
    ...f,
    slabHeight: 0.34,
    apartments: createFloorApartments(f.floorNumber),
  })),
};

export function getFloorConfig(floorNumber: number): FloorConfig | undefined {
  return BUILDING_CONFIG.floors.find((f) => f.floorNumber === floorNumber);
}

export function getApartmentById(id: string): ApartmentUnit | undefined {
  for (const floor of BUILDING_CONFIG.floors) {
    const found = floor.apartments.find((a) => a.id === id);
    if (found) return found;
  }
  return undefined;
}

export const RECEPTION_DIALOGUE = [
  {
    speaker: "Arjun (Homebuyer)",
    actor: "maleCustomer" as const,
    line: "We are looking for a sun-lit 3BHK on Floor 03 with an open kitchen and generous balcony.",
  },
  {
    speaker: "Ananya (Sales Director)",
    actor: "receptionist" as const,
    line: "Welcome to Incredoo Residences. Floor 03 hosts Flat 0301 — a 2,002 sq.ft 3BHK Premium Residence.",
  },
  {
    speaker: "Meera (Homebuyer)",
    actor: "femaleCustomer" as const,
    line: "Can we isolate Floor 03 on the 5-story tower and inspect the appliances, materials, and lighting inside?",
  },
  {
    speaker: "Ananya (Sales Director)",
    actor: "receptionist" as const,
    line: "Of course. Click any floor, enter Flat 0301 or 0302, inspect every appliance, and switch Day, Dusk, or Night lighting.",
  },
] as const;

export type BuildingSelectorId = "incredoo-tower";

export interface ShowroomBuildingMeta {
  id: BuildingSelectorId;
  code: string;
  name: string;
  floors: number;
  facadeSystem: string;
  summary: string;
}

export const SHOWROOM_BUILDINGS: Record<BuildingSelectorId, ShowroomBuildingMeta> = {
  "incredoo-tower": {
    id: "incredoo-tower",
    code: "5 FLOORS · 10 RESIDENCES",
    name: "Incredoo Residences",
    floors: 5,
    facadeSystem: "Board-Formed Concrete Piers · Honed Travertine Balconies · Solar Low-E Glazing",
    summary:
      "Five-story boutique residential tower with central twin-lift stair core, double-height porte-cochère reception lobby, structured parking apron, and two deep-plan residences per floor.",
  },
};
