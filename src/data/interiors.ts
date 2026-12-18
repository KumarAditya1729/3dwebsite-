export interface InteriorGalleryReference {
  id: string;
  sourceLabel: string;
  spatialCategory: "Living & Lounge" | "Kitchen & Dining" | "Bedroom Suite" | "Corporate & Studio" | "Unlabeled Render";
  visualTone: string;
  image: string;
  isConceptReference: boolean;
  note: string;
}

/**
 * The public scrape of https://www.incredooarchitect.com/interiordesigninjabalpur
 * documented 19 interior gallery label entries (RENDER - 5, RENDER - 3, VIEW1..VIEW8, R1..R12, etc.)
 * whose individual Wix CDN URLs were not exposed in the extraction.
 * Below we faithfully index the documented source labels and pair them with
 * verified project imagery and clearly labeled demo concept studies without inventing project captions.
 */
export const INTERIOR_GALLERY_ITEMS: InteriorGalleryReference[] = [
  {
    id: "concept-living-pavilion",
    sourceLabel: "Concept Study — Travertine & Timber Pavilion",
    spatialCategory: "Living & Lounge",
    visualTone: "Golden Hour · Limestone, Timber & Water Court",
    image: "/images/concept/hero-pavilion.jpg",
    isConceptReference: true,
    note: "Demo-only architectural concept study illustrating natural daylighting and stone-timber materiality.",
  },
  {
    id: "proj-ref-opalz",
    sourceLabel: "Opalz Danube Properties — Spatial Reference",
    spatialCategory: "Corporate & Studio",
    visualTone: "High-Rise Contemporary Facade & Lounge",
    image: "/images/projects/opalz-danube-properties.jpg",
    isConceptReference: false,
    note: "Verified Incredoo project asset (Dubai, UAE, 2022).",
  },
  {
    id: "proj-ref-maharaja",
    sourceLabel: "Maharaja Mansion — Spatial Reference",
    spatialCategory: "Living & Lounge",
    visualTone: "Warm Masonry & Terrace Elevation",
    image: "/images/projects/maharaja-mansion.jpg",
    isConceptReference: false,
    note: "Verified Incredoo project asset (Neemrana, Rajasthan, 2021).",
  },
  {
    id: "proj-ref-otherside",
    sourceLabel: "Otherside Resort — Hospitality Spatial Reference",
    spatialCategory: "Living & Lounge",
    visualTone: "Courtyard Pool & Outdoor Lounge Pavilion",
    image: "/images/projects/otherside-resort.jpg",
    isConceptReference: false,
    note: "Verified Incredoo project asset (Hyderabad, Telangana, 2021).",
  },
  {
    id: "proj-ref-mount-lake",
    sourceLabel: "The Mount Lake Resort — Hospitality Study",
    spatialCategory: "Bedroom Suite",
    visualTone: "Natural Stone & Landscape Retreat",
    image: "/images/projects/the-mount-lake-resort.jpg",
    isConceptReference: false,
    note: "Verified Incredoo project asset (Alwar, Rajasthan, 2020).",
  },
  {
    id: "proj-ref-tranquil",
    sourceLabel: "Tranquil East Apartment — Residential Reference",
    spatialCategory: "Kitchen & Dining",
    visualTone: "Contemporary Residential Massing & Glazing",
    image: "/images/projects/tranquil-east-apartment.jpg",
    isConceptReference: false,
    note: "Verified Incredoo project asset (Hyderabad, Telangana, 2021).",
  },
];

export const SOURCE_INTERIOR_LABELS: string[] = [
  "RENDER - 1",
  "RENDER - 2",
  "RENDER - 3",
  "RENDER - 5",
  "VIEW1",
  "VIEW2",
  "VIEW3",
  "VIEW4",
  "VIEW6",
  "VIEW7",
  "VIEW8",
  "R1 (1)",
  "R2",
  "R3",
  "R12",
  "11",
  "sample",
  "-post-ai-image-206",
  "-post-ai-image-217",
];

export const XR_APPLICATIONS = [
  {
    id: "highrises",
    title: "Highrises",
    summary:
      "Vertical residential towers evaluated across floor plates, facade articulation, balcony sightlines, and daylight orientation.",
    representativeProjectSlug: "opalz-danube-properties",
  },
  {
    id: "interiors",
    title: "Interiors",
    summary:
      "Real-scale room walkthroughs testing custom furniture proportions, material finishes, and indirect lighting configurations.",
    representativeProjectSlug: "maharaja-mansion",
  },
  {
    id: "townships",
    title: "Townships",
    summary:
      "Masterplanned residential colonies and multi-acre layouts experienced from aerial circulation down to street-level perspectives.",
    representativeProjectSlug: "27-cross-road",
  },
  {
    id: "commercial",
    title: "Commercial",
    summary:
      "Investor and client walkthroughs for corporate environments, mixed-use elevations, and workplace spatial planning.",
    representativeProjectSlug: "urban-habitat",
  },
  {
    id: "hospitality",
    title: "Hospitality",
    summary:
      "Resort villas, water courts, and landscape retreats previewed across morning, golden hour, and illuminated night scenes.",
    representativeProjectSlug: "otherside-resort",
  },
] as const;
