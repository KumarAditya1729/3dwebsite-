import {
  ArchitecturalCollisionWorld,
  ArchitecturalNavGrid,
} from "./architecturalNavigation";

export interface ExperienceWorldNavigation {
  collisionWorld: ArchitecturalCollisionWorld;
  galleryNav: ArchitecturalNavGrid;
  neighbourhoodNav: ArchitecturalNavGrid;
  suiteNav: ArchitecturalNavGrid;
  zReception: number;
  zBrand: number;
  zAv: number;
  zModel: number;
  zLocation: number;
  zInterior: number;
  zMeeting: number;
  locCenterX: number;
}

/**
 * Registers all architectural, furniture, artwork, glass, door, building, and plinth
 * collision primitives and constructs uniform walkable navigation meshes for:
 * 1) Experience Exhibition Spine (Reception -> Brand Wall -> AV Room -> Scale Model)
 * 2) Neighbourhood Masterplan Estate Courtyard & Boulevards
 * 3) Inside Floor Suite (Living, Dining, Kitchen & Master Bedroom connected via Walnut Doorway)
 * 4) Executive Meeting Room (Scroll Chapter 09)
 */
export function buildExperienceWorldNavigation(
  variant: "intro" | "scroll",
): ExperienceWorldNavigation {
  const zReception = variant === "intro" ? 6 : 10;
  const zBrand = variant === "intro" ? -3.2 : -2;
  const zAv = variant === "intro" ? -20 : -38;
  const zModel = variant === "intro" ? -38.5 : -51;
  const zLocation = variant === "intro" ? -54.5 : -19;
  const zInterior = variant === "intro" ? -74 : -95;
  const zMeeting = -134;
  const locCenterX = variant === "intro" ? -6.8 : 0;

  const world = new ArchitecturalCollisionWorld();

  const hallEndZ = variant === "intro" ? -59 : -82;
  const hallStartZ = 18;
  const hallLen = hallStartZ - hallEndZ;
  const hallCenterZ = (hallStartZ + hallEndZ) / 2;

  // Walkable floor zones
  world.addWalkableZone({
    id: "gallery-floor",
    minX: -14.2,
    maxX: 11.2,
    minZ: hallEndZ,
    maxZ: hallStartZ,
    floorY: 0,
    ceilingY: 5.9,
  });

  world.addWalkableZone({
    id: "neighbourhood-plinth",
    minX: locCenterX - 9.4,
    maxX: locCenterX + 9.4,
    minZ: zLocation - 7.7,
    maxZ: zLocation + 7.7,
    floorY: 0.3,
    ceilingY: 8.5,
  });

  world.addWalkableZone({
    id: "inside-floor-suite",
    minX: -7.35,
    maxX: 7.35,
    minZ: zInterior - 8.4,
    maxZ: zInterior + 5.7,
    floorY: 0.12,
    ceilingY: 4.1,
  });

  if (variant === "scroll") {
    world.addWalkableZone({
      id: "suite-meeting-corridor",
      minX: -1.8,
      maxX: 7.8,
      minZ: zMeeting + 2.5,
      maxZ: zInterior - 5.5,
      floorY: 0.12,
      ceilingY: 4.0,
    });
    world.addWalkableZone({
      id: "meeting-room",
      minX: -5.9,
      maxX: 5.9,
      minZ: zMeeting - 4.5,
      maxZ: zMeeting + 4.5,
      floorY: 0.02,
      ceilingY: 3.9,
    });
  }

  // ── Exhibition Gallery Spine Perimeter Walls & Structural Steel Columns ──────
  world.addBox("gallery-wall-right", "wall", 11.6, 3.1, hallCenterZ, 0.45, 6.2, hallLen);
  world.addBox("gallery-wall-left", "wall", -14.6, 3.1, hallCenterZ, 0.45, 6.2, hallLen);

  for (let z = 16; z >= -58; z -= 8.5) {
    world.addBox(`col-l-${z}`, "column", -10.2, 3.0, z, 0.42, 6.0, 0.44);
    world.addBox(`col-r-${z}`, "column", 7.2, 3.0, z, 0.42, 6.0, 0.44);
  }

  // ── 01 Reception Lobby Furniture & Walls ───────────────────────────────────
  world.addBox("rec-desk", "table", 0, 0.56, zReception, 4.9, 1.12, 1.32);
  world.addBox("rec-timber-backdrop", "wall", 0, 2.25, zReception - 3.0, 9.65, 4.5, 0.34);
  world.addBox("rec-sign-backplate", "artwork", 0, 2.75, zReception - 2.83, 5.65, 1.9, 0.16);
  world.addBox("rec-desk-chair", "chair", 0, 0.5, zReception - 1.05, 0.72, 1.0, 0.72);
  world.addBox("rec-lounge-armchair", "chair", 3.55, 0.45, zReception + 1.35, 0.95, 0.9, 0.95);
  world.addCylinderObstacle("rec-planter-l", "furniture", -3.15, 0, 1.4, zReception - 0.35, 0.36);
  world.addCylinderObstacle("rec-planter-r", "furniture", 3.15, 0, 1.4, zReception - 0.35, 0.36);

  // ── 02 Brand Wall + Framed Gallery Artworks & Brass Plaques ────────────────
  world.addBox("brand-wall-core", "wall", -5.8, 2.3, zBrand, 0.44, 4.6, 9.85);
  [-2.45, 0, 2.45].forEach((dz, i) => {
    world.addBox(`brand-art-${i}`, "artwork", -5.54, 2.2, zBrand + dz, 0.24, 2.2, 2.36);
  });

  // ── 04 AV Screening Hall + Court Tower Plinth + Lounge Sofa ────────────────
  if (variant === "intro") {
    world.addBox("av-acoustic-wall", "wall", 7.45, 2.6, zAv, 0.4, 5.2, 10.65);
    world.addBox("av-screen-frame", "artwork", 7.22, 2.68, zAv, 0.24, 4.5, 8.45);
    world.addBox("av-lounge-sofa", "furniture", 1.6, 0.45, zAv + 1.4, 0.95, 0.9, 2.25);
  } else {
    world.addBox("av-acoustic-wall", "wall", 0, 2.6, zAv - 3.3, 12.6, 5.2, 0.4);
    world.addBox("av-screen-frame", "artwork", 0, 2.75, zAv - 3.1, 11.0, 4.5, 0.24);
    world.addBox("av-lounge-sofa", "furniture", -1.5, 0.45, zAv + 2.2, 2.25, 0.9, 0.95);
  }
  world.addBox("av-court-plinth", "plinth", 4.2, 1.4, zAv - 4.4, 4.3, 2.8, 3.9);

  // ── 05 Scale Model Plinth ──────────────────────────────────────────────────
  world.addCylinderObstacle("model-circular-plinth", "plinth", 0, 0, 5.2, zModel, 4.82);

  // ── 03 Neighbourhood Masterplan Obstacles (Towers, Villas, Houses, Walls) ──
  [
    { x: -3.0, z: -2.4, w: 1.75, d: 1.65 },
    { x: 3.0, z: -2.4, w: 1.8, d: 1.6 },
    { x: -3.4, z: 1.9, w: 1.65, d: 1.55 },
    { x: 3.4, z: 1.9, w: 1.65, d: 1.55 },
  ].forEach((b, idx) => {
    world.addBox(
      `nb-tower-${idx}`,
      "column",
      locCenterX + b.x,
      2.5,
      zLocation + b.z,
      b.w,
      5.0,
      b.d,
    );
  });

  [
    { x: -0.2, z: -2.9, w: 2.2, d: 1.8 },
    { x: -0.1, z: 2.95, w: 2.2, d: 1.8 },
    { x: -5.4, z: -0.35, w: 1.8, d: 2.2 },
    { x: 5.4, z: -0.35, w: 1.8, d: 2.2 },
  ].forEach((v, idx) => {
    world.addBox(
      `nb-villa-${idx}`,
      "column",
      locCenterX + v.x,
      1.2,
      zLocation + v.z,
      v.w,
      2.2,
      v.d,
    );
  });

  [
    { x: -6.0, z: -3.7 },
    { x: 5.9, z: -3.7 },
    { x: 5.9, z: 3.8 },
    { x: -6.0, z: 3.8 },
  ].forEach((h, idx) => {
    world.addBox(
      `nb-house-${idx}`,
      "column",
      locCenterX + h.x,
      1.1,
      zLocation + h.z,
      1.85,
      2.0,
      1.75,
    );
  });

  // Perimeter dwarf compound walls
  world.addBox("nb-wall-sw", "wall", locCenterX - 3.8, 0.55, zLocation + 5.35, 6.2, 0.6, 0.25);
  world.addBox("nb-wall-se", "wall", locCenterX + 3.8, 0.55, zLocation + 5.35, 6.2, 0.6, 0.25);
  world.addBox("nb-wall-n", "wall", locCenterX, 0.55, zLocation - 5.35, 13.8, 0.6, 0.25);

  // ── 07-09 Inside Floor Suite (zInterior relative) ─────────────────────────
  // Exterior Marble Feature Wall (West) + Kitchen Stone Wall (East) + Foyer Door Wall (South)
  world.addBox("suite-wall-west", "wall", -7.5, 2.08, zInterior, 0.34, 4.15, 11.5);
  world.addBox("suite-wall-east", "wall", 7.5, 2.08, zInterior, 0.34, 4.15, 11.5);
  // Connecting Suite Foyer South Architectural Glass Partitions (open central 2.6m portal at x=-1.8..+0.8)
  world.addBox("suite-foyer-wall-w", "glass", -4.6, 2.04, zInterior + 5.6, 5.6, 3.9, 0.16);
  world.addBox("suite-foyer-wall-e", "glass", 4.1, 2.04, zInterior + 5.6, 6.6, 3.9, 0.16);

  // Partition walls separating Living/Dining from Master Bedroom Suite (leaving doorway x: -0.54 .. +1.24 open/hinged)
  world.addBox("suite-part-left", "wall", -3.45, 2.08, zInterior - 2.0, 5.8, 4.15, 0.28);
  world.addBox("suite-part-right", "wall", 4.15, 2.08, zInterior - 2.0, 5.8, 4.15, 0.28);

  // Interactive Hinged Walnut Bedroom Door (open by default so suite nav passes cleanly; blocks when closed)
  world.registerDoor("suite-bedroom", true, 0.35, 1.35, zInterior - 2.0, 1.78, 2.5, 0.24);

  // Rear Sliding Glass Terrace Wall (solid transparent glass barrier) & Exterior Terrace Glass Railing
  world.addBox("suite-rear-glass", "glass", 0, 2.1, zInterior - 5.65, 14.8, 3.9, 0.2);
  world.addBox("suite-terrace-rail", "glass", 0, 0.75, zInterior - 8.45, 15.2, 1.2, 0.16);

  // Wall-mounted 4K OLED TV, Flat Plaque & Split AC / Wall Art (prevent passing through mounted frames)
  world.addBox("suite-tv-wall-mount", "artwork", -7.28, 1.72, zInterior + 0.5, 0.22, 1.5, 2.55);
  world.addBox("suite-flat-plaque", "artwork", -3.4, 2.35, zInterior - 1.84, 1.9, 0.55, 0.12);

  // Living Lounge Furnishings
  world.addBox("suite-sofa", "furniture", -2.3, 0.5, zInterior + 0.5, 1.05, 0.9, 2.25);
  world.addBox("suite-coffee-table", "table", -3.9, 0.35, zInterior + 0.5, 0.85, 0.55, 1.25);
  world.addBox("suite-armchair", "chair", -3.6, 0.5, zInterior + 2.4, 0.92, 0.92, 0.92);
  world.addBox("suite-side-table", "table", -2.25, 0.4, zInterior + 2.15, 0.58, 0.65, 0.58);
  world.addBox("suite-tv-console", "furniture", -6.92, 0.45, zInterior + 0.5, 0.68, 0.75, 2.15);
  world.addCylinderObstacle("suite-planter", "furniture", -6.45, 0.12, 1.3, zInterior - 1.15, 0.34);
  world.addCylinderObstacle("suite-floor-lamp", "furniture", -6.45, 0.12, 1.8, zInterior + 2.4, 0.28);
  world.addBox("suite-bookcase", "furniture", -5.2, 1.1, zInterior - 1.65, 1.25, 2.15, 0.5);

  // Dining Suite Table & 4 Upholstered Chairs
  world.addBox("suite-dining-table", "table", 1.6, 0.48, zInterior + 2.4, 1.55, 0.85, 1.15);
  world.addBox("suite-dining-chair-l", "chair", 0.58, 0.52, zInterior + 2.4, 0.56, 0.95, 0.56);
  world.addBox("suite-dining-chair-r", "chair", 2.62, 0.52, zInterior + 2.4, 0.56, 0.95, 0.56);
  world.addBox("suite-dining-chair-f", "chair", 1.6, 0.52, zInterior + 1.5, 0.56, 0.95, 0.56);
  world.addBox("suite-dining-chair-b", "chair", 1.6, 0.52, zInterior + 3.3, 0.56, 0.95, 0.56);

  // Kitchen Counters, Fridge, Island Bar & Bar Chairs
  world.addBox("suite-kitchen-run", "appliance", 6.75, 1.1, zInterior + 0.3, 0.95, 2.2, 4.55);
  world.addBox("suite-kitchen-island", "table", 4.48, 0.6, zInterior + 0.8, 1.12, 1.1, 2.48);
  world.addCylinderObstacle("suite-bar-stool-1", "chair", 3.68, 0.12, 0.95, zInterior + 0.25, 0.26);
  world.addCylinderObstacle("suite-bar-stool-2", "chair", 3.68, 0.12, 0.95, zInterior + 1.35, 0.26);

  // Master Bedroom Double Bed & Built-in Walnut Wardrobe
  world.addBox("suite-bed-double", "furniture", 1.6, 0.45, zInterior - 4.1, 2.1, 0.9, 2.3);
  world.addBox("suite-wardrobe", "furniture", -1.6, 1.4, zInterior - 5.18, 2.15, 2.6, 0.72);

  // ── 10 Executive Meeting Room Obstacles (scroll variant) ─────────────────
  if (variant === "scroll") {
    world.addBox("mr-wall-north", "wall", 0, 2.0, zMeeting - 4.68, 12.6, 4.0, 0.34);
    world.addBox("mr-wall-south", "wall", 0, 2.0, zMeeting + 4.68, 12.6, 4.0, 0.34);
    world.addBox("mr-wall-east-n", "wall", 6.08, 2.0, zMeeting - 1.25, 0.34, 4.0, 6.9);
    world.addBox("mr-wall-east-s", "wall", 6.08, 2.0, zMeeting + 4.05, 0.34, 4.0, 1.3);
    world.registerDoor("meeting-entry", false, 6.02, 1.25, zMeeting + 2.84, 0.3, 2.5, 1.2);
    world.addBox("mr-glass-west", "glass", -5.98, 2.0, zMeeting, 0.24, 3.9, 9.2);
    world.addBox("mr-display-wall", "artwork", 0, 1.98, zMeeting - 4.44, 4.8, 2.4, 0.2);
    world.addBox("mr-table", "table", 0, 0.45, zMeeting - 0.25, 2.05, 0.9, 4.7);
    world.addBox("mr-credenza", "furniture", 5.58, 0.45, zMeeting - 0.8, 0.72, 0.95, 3.6);
  }

  // Construct 2D Walkable NavGrids for autonomous walking characters
  const galleryNav = new ArchitecturalNavGrid(
    world,
    {
      minX: -9.5,
      maxX: 6.5,
      minZ: zModel + 4.2,
      maxZ: zReception + 1.0,
      floorY: 0,
    },
    0.38,
    0.29,
  );

  const neighbourhoodNav = new ArchitecturalNavGrid(
    world,
    {
      minX: locCenterX - 7.8,
      maxX: locCenterX + 7.8,
      minZ: zLocation - 5.1,
      maxZ: zLocation + 5.1,
      floorY: 0.3,
    },
    0.36,
    0.27,
  );

  const suiteNav = new ArchitecturalNavGrid(
    world,
    {
      minX: -6.2,
      maxX: 6.0,
      minZ: zInterior - 5.2,
      maxZ: zInterior + 4.4,
      floorY: 0.12,
    },
    0.32,
    0.27,
  );

  return {
    collisionWorld: world,
    galleryNav,
    neighbourhoodNav,
    suiteNav,
    zReception,
    zBrand,
    zAv,
    zModel,
    zLocation,
    zInterior,
    zMeeting,
    locCenterX,
  };
}

/**
 * Exact architectural walls, internal partitions, glass balustrades, doorways,
 * appliances, and furniture bounds for the multi-room Incredoo Tower residences
 * (`ApartmentWalkthroughScene.tsx`), keeping cameras and first-person navigation
 * strictly inside walkable interiors with zero wall/furniture clipping.
 */
export function buildShowroomApartmentNavigation(
  doorsOpen: boolean,
  hasThirdBedroom = true,
): ArchitecturalCollisionWorld {
  const world = new ArchitecturalCollisionWorld();

  world.addWalkableZone({
    id: "residence-interior-and-balcony",
    minX: -8.35,
    maxX: 8.35,
    minZ: -5.5,
    maxZ: 7.85,
    floorY: 0,
    ceilingY: 3.16,
  });

  // 1. Exterior Structural Perimeter Envelope
  world.addBox("apt-wall-north-w", "wall", -4.7, 1.6, -5.8, 7.8, 3.2, 0.3);
  world.addBox("apt-wall-north-e", "wall", 4.7, 1.6, -5.8, 7.8, 3.2, 0.3);
  world.registerDoor("main-entry", false, 0.0, 1.35, -5.78, 1.6, 2.7, 0.25);
  world.addBox("apt-wall-west", "wall", -8.6, 1.6, 0.0, 0.3, 3.2, 11.8);
  world.addBox("apt-wall-east", "wall", 8.6, 1.6, 0.0, 0.3, 3.2, 11.8);

  // 2. South Low-E Curtain Glazing & Sky Balcony Glass Balustrade
  world.addBox("apt-south-glass-w", "glass", -7.5, 1.6, 5.6, 2.1, 3.1, 0.16);
  world.registerDoor("balcony-living", doorsOpen, -4.9, 1.45, 5.6, 3.0, 2.9, 0.14);
  world.addBox("apt-south-glass-c", "glass", 0.4, 1.6, 5.6, 7.6, 3.1, 0.16);
  world.registerDoor("balcony-master", doorsOpen, 5.5, 1.45, 5.6, 2.6, 2.9, 0.14);
  world.addBox("apt-south-glass-e", "glass", 7.7, 1.6, 5.6, 1.8, 3.1, 0.16);

  world.addBox("apt-balcony-rail-s", "glass", 0.0, 0.6, 8.05, 17.2, 1.2, 0.16);
  world.addBox("apt-balcony-rail-w", "glass", -8.55, 0.6, 6.85, 0.16, 1.2, 2.4);
  world.addBox("apt-balcony-rail-e", "glass", 8.55, 0.6, 6.85, 0.16, 1.2, 2.4);

  // 3. Central East Acoustic Spine (x = 1.8) + Gallery & Master Entry Portals
  world.addBox("apt-spine-a", "wall", 1.8, 1.6, -4.02, 0.22, 3.2, 3.55);
  world.addBox("apt-spine-b", "wall", 1.8, 1.6, 1.65, 0.22, 3.2, 4.4);
  world.registerDoor("master-suite", doorsOpen, 1.8, 1.25, 4.45, 0.22, 2.5, 1.2);
  world.addBox("apt-spine-c", "wall", 1.8, 1.6, 5.32, 0.22, 3.2, 0.55);

  // 4. Common Bath Partitions (`x: 1.8..4.7, z: -5.7..-2.9`)
  world.addBox("apt-cbath-e", "wall", 4.7, 1.6, -4.3, 0.2, 3.2, 2.8);
  world.addBox("apt-cbath-s-w", "wall", 2.3, 1.6, -2.9, 1.0, 3.2, 0.2);
  world.registerDoor("common-bath", doorsOpen, 3.25, 1.25, -2.9, 0.9, 2.5, 0.2);
  world.addBox("apt-cbath-s-e", "wall", 4.2, 1.6, -2.9, 1.0, 3.2, 0.2);

  // 5. East Bedroom Corridor Wall (`x = 4.7`) + Bed 2 & Bed 3 Doors
  world.addBox("apt-ebed-div-w1", "wall", 4.7, 1.6, -2.75, 0.2, 3.2, 0.3);
  world.registerDoor("bedroom-2", doorsOpen, 4.7, 1.25, -2.15, 0.2, 2.5, 0.95);
  world.addBox("apt-ebed-div-mid", "wall", 4.7, 1.6, -1.48, 0.2, 3.2, 0.42);
  world.registerDoor("bedroom-3", doorsOpen || !hasThirdBedroom, 4.7, 1.25, -0.8, 0.2, 2.5, 0.95);
  world.addBox("apt-ebed-div-s", "wall", 4.7, 1.6, 0.65, 0.2, 3.2, 1.95);
  world.addBox("apt-bed2-bed3-wall", "wall", 6.6, 1.6, -1.6, 3.8, 3.2, 0.2);
  if (hasThirdBedroom) {
    world.addBox("apt-bed3-master-wall", "wall", 6.6, 1.6, 1.6, 3.8, 3.2, 0.2);
  }

  // 6. Master Bath Partitions (`x: 1.8..4.7, z: -0.2..2.5`)
  world.addBox("apt-mbath-n", "wall", 3.25, 1.6, -0.2, 2.9, 3.2, 0.2);
  world.addBox("apt-mbath-s-w", "wall", 2.35, 1.6, 2.5, 1.05, 3.2, 0.2);
  world.registerDoor("master-bath", doorsOpen, 3.35, 1.25, 2.5, 0.95, 2.5, 0.2);
  world.addBox("apt-mbath-s-e", "wall", 4.25, 1.6, 2.5, 0.95, 3.2, 0.2);
  world.addBox("apt-mbath-shower", "glass", 3.3, 1.2, 1.35, 0.16, 2.4, 1.45);
  world.addBox("apt-cbath-shower", "glass", 3.45, 1.2, -4.0, 0.16, 2.4, 1.45);

  // 7. Living, Dining & Kitchen Furnishings / Appliances
  world.addBox("apt-media-wall", "artwork", -8.25, 1.3, 3.2, 0.55, 2.5, 3.5);
  world.addBox("apt-sofa", "furniture", -4.8, 0.5, 3.2, 1.05, 0.95, 2.95);
  world.addBox("apt-coffee-table", "table", -6.45, 0.35, 3.2, 0.95, 0.6, 1.54);
  world.addBox("apt-armchair", "chair", -5.2, 0.5, 4.75, 0.95, 0.95, 0.95);
  world.addBox("apt-ottoman", "furniture", -6.15, 0.35, 1.65, 0.72, 0.52, 0.72);
  world.addBox("apt-dining-table", "table", -5.5, 0.5, -0.75, 2.3, 0.95, 1.15);
  world.addBox("apt-kitchen-run", "appliance", -5.75, 1.0, -5.35, 4.9, 2.1, 0.85);
  world.addBox("apt-kitchen-island", "table", -5.65, 0.55, -3.35, 2.95, 1.05, 1.06);
  world.addBox("apt-washer", "appliance", -8.06, 0.55, -2.95, 0.7, 1.05, 0.7);
  world.addBox("apt-balcony-set", "table", -4.2, 0.45, 6.95, 1.85, 0.85, 0.9);

  // 8. Bedrooms & Bathrooms Fixtures
  world.addBox("apt-master-bed", "furniture", 7.2, 0.55, 3.65, 2.25, 1.1, 2.15);
  world.addBox("apt-master-wardrobe", "furniture", 5.4, 1.4, 1.85, 2.85, 2.8, 0.65);
  world.addBox("apt-bed2-bed", "furniture", 7.1, 0.5, -3.65, 2.05, 1.0, 1.75);
  world.addBox("apt-bed2-wardrobe", "furniture", 5.7, 1.35, -5.32, 1.8, 2.6, 0.62);
  if (hasThirdBedroom) {
    world.addBox("apt-study-desk", "table", 6.4, 0.45, -0.78, 1.8, 0.85, 0.72);
    world.addBox("apt-study-daybed", "furniture", 6.2, 0.4, 0.95, 1.9, 0.8, 0.95);
  }
  world.addBox("apt-mbath-vanity", "furniture", 3.1, 0.6, 0.15, 1.55, 1.2, 0.58);
  world.addBox("apt-cbath-vanity", "furniture", 3.1, 0.6, -5.25, 1.5, 1.2, 0.58);

  return world;
}

/**
 * Spatial collision bounds for the /showroom Marble Reception Lobby (ReceptionScene.tsx)
 * ensuring camera orbit never intersects rear travertine wall, desk, planters, or lounge chairs.
 */
export function buildShowroomReceptionNavigation(): ArchitecturalCollisionWorld {
  const world = new ArchitecturalCollisionWorld();

  world.addWalkableZone({
    id: "showroom-reception-lobby",
    minX: -9.5,
    maxX: 9.5,
    minZ: -3.4,
    maxZ: 7.4,
    floorY: 0,
    ceilingY: 4.15,
  });

  world.addBox("sr-rear-wall", "wall", 0, 2.6, -3.6, 22, 5.2, 0.42);
  world.addBox("sr-reception-desk", "table", 0.3, 0.58, -1.25, 4.4, 1.15, 1.2);
  world.addBox("sr-lounge-chair-l", "chair", -3.3, 0.48, 0.8, 0.95, 0.95, 0.95);
  world.addBox("sr-lounge-chair-r", "chair", 3.4, 0.48, 0.9, 0.95, 0.95, 0.95);
  world.addBox("sr-coffee-table", "table", -2.5, 0.32, 1.55, 1.0, 0.6, 1.0);

  return world;
}
