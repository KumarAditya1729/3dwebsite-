export type ProjectFilterCategory =
  | "All"
  | "Apartment Project"
  | "Township Project"
  | "Resort Project"
  | "Residential Project";

export interface ProjectItem {
  slug: string;
  title: string;
  filterCategory: Exclude<ProjectFilterCategory, "All">;
  listingLabel: string;
  buildingType: string;
  location: string;
  year: number;
  clientOrDeveloper?: string;
  siteScaleNote?: string;
  featuredOnHome: boolean;
  image: string;
  aspectPreference: "landscape" | "portrait" | "square";
  width: number;
  height: number;
  sourceDetailUrl: string;
  /** Spatial coordinates for the 3D Interactive Masterplan demo plinth */
  masterplanCoord: [number, number];
  /** Architectural massing proportion in the 3D Masterplan demo */
  massingProfile: "tower" | "courtyard" | "township" | "resort";
}

export const PROJECT_FILTERS: ProjectFilterCategory[] = [
  "All",
  "Apartment Project",
  "Township Project",
  "Resort Project",
  "Residential Project",
];

export const PROJECTS: ProjectItem[] = [
  {
    slug: "opalz-danube-properties",
    title: "Opalz Danube Properties",
    filterCategory: "Apartment Project",
    listingLabel: "Apartment Project",
    buildingType: "Apartment Building",
    location: "Dubai, UAE",
    year: 2022,
    clientOrDeveloper: "Danube Properties",
    featuredOnHome: true,
    image: "/images/projects/opalz-danube-properties.jpg",
    aspectPreference: "landscape",
    width: 980,
    height: 551,
    sourceDetailUrl: "https://www.incredooarchitect.com/projects/-opalz-danube-properties",
    masterplanCoord: [-4.2, -2.4],
    massingProfile: "tower",
  },
  {
    slug: "urban-habitat",
    title: "Urban Habitat",
    filterCategory: "Apartment Project",
    listingLabel: "Apartment Project",
    buildingType: "Apartment Building",
    location: "Hyderabad, Telangana, India",
    year: 2022,
    clientOrDeveloper: "Vijeta Group",
    siteScaleNote: "2.73 Acres (noted in source metadata)",
    featuredOnHome: true,
    image: "/images/projects/urban-habitat.jpg",
    aspectPreference: "landscape",
    width: 980,
    height: 551,
    sourceDetailUrl: "https://www.incredooarchitect.com/projects/urban-habitat",
    masterplanCoord: [-1.8, -3.1],
    massingProfile: "tower",
  },
  {
    slug: "maharaja-mansion",
    title: "Maharaja Mansion",
    filterCategory: "Apartment Project",
    listingLabel: "Apartment Project",
    buildingType: "Apartment Building",
    location: "Neemrana, Rajasthan, India",
    year: 2021,
    clientOrDeveloper: "Gennext Infra",
    featuredOnHome: false,
    image: "/images/projects/maharaja-mansion.jpg",
    aspectPreference: "landscape",
    width: 980,
    height: 551,
    sourceDetailUrl: "https://www.incredooarchitect.com/projects/maharaja-mansion",
    masterplanCoord: [1.4, -2.7],
    massingProfile: "courtyard",
  },
  {
    slug: "hrt-nirvana",
    title: "HRT Nirvana",
    filterCategory: "Apartment Project",
    listingLabel: "Apartment Project",
    buildingType: "Apartment Building",
    location: "Andhra Pradesh, India",
    year: 2022,
    // Developer/client intentionally omitted: not present in extracted source metadata
    featuredOnHome: true,
    image: "/images/projects/hrt-nirvana.jpg",
    aspectPreference: "landscape",
    width: 980,
    height: 551,
    sourceDetailUrl: "https://www.incredooarchitect.com/projects/hrt--nirvana",
    masterplanCoord: [4.1, -2.0],
    massingProfile: "tower",
  },
  {
    slug: "tranquil-east-apartment",
    title: "Tranquil East Apartment",
    filterCategory: "Apartment Project",
    listingLabel: "Apartment Project",
    buildingType: "Apartment Building",
    location: "Hyderabad, Telangana, India",
    year: 2021,
    clientOrDeveloper: "Vijeta Group",
    featuredOnHome: true,
    image: "/images/projects/tranquil-east-apartment.jpg",
    aspectPreference: "landscape",
    width: 980,
    height: 551,
    sourceDetailUrl: "https://www.incredooarchitect.com/projects/tranquil-east-apartment",
    masterplanCoord: [-3.6, 0.2],
    massingProfile: "tower",
  },
  {
    slug: "ashapura-apartment",
    title: "Ashapura Apartment",
    filterCategory: "Apartment Project",
    listingLabel: "Apartment Project",
    buildingType: "Apartment Building",
    location: "Mumbai, Maharashtra, India",
    year: 2022,
    clientOrDeveloper: "Ashapura Developers",
    featuredOnHome: false,
    image: "/images/projects/ashapura-apartment.jpg",
    aspectPreference: "square",
    width: 980,
    height: 945,
    sourceDetailUrl: "https://www.incredooarchitect.com/projects/ashapura-apartment",
    masterplanCoord: [-0.9, -0.3],
    massingProfile: "tower",
  },
  {
    slug: "27-cross-road",
    title: "27 Cross Road",
    filterCategory: "Township Project",
    listingLabel: "Township Project",
    buildingType: "Township",
    location: "Dehradun, Uttarakhand, India",
    year: 2021,
    clientOrDeveloper: "Mahalaxmi Group",
    featuredOnHome: true,
    image: "/images/projects/27-cross-road.jpg",
    aspectPreference: "landscape",
    width: 980,
    height: 551,
    sourceDetailUrl: "https://www.incredooarchitect.com/projects/27-cross-road",
    masterplanCoord: [2.2, 0.3],
    massingProfile: "township",
  },
  {
    slug: "the-mount-lake-resort",
    title: "The Mount Lake Resort",
    filterCategory: "Resort Project",
    listingLabel: "Nature Farm Resort",
    buildingType: "Resort",
    location: "Alwar, Rajasthan, India",
    year: 2020,
    clientOrDeveloper: "Pacific Farmlands",
    featuredOnHome: false,
    image: "/images/projects/the-mount-lake-resort.jpg",
    aspectPreference: "landscape",
    width: 980,
    height: 551,
    sourceDetailUrl: "https://www.incredooarchitect.com/projects/the-mount-lake-resort",
    masterplanCoord: [4.5, 1.0],
    massingProfile: "resort",
  },
  {
    slug: "dlfs-residential-building",
    title: "DLF's Residential Building",
    filterCategory: "Apartment Project",
    listingLabel: "Apartment Project",
    buildingType: "Apartment Building",
    location: "Gurgaon, New Delhi, India",
    year: 2022,
    clientOrDeveloper: "DLF",
    featuredOnHome: false,
    image: "/images/projects/dlfs-residential-building.jpg",
    aspectPreference: "landscape",
    width: 980,
    height: 551,
    sourceDetailUrl: "https://www.incredooarchitect.com/projects/dlf's-residential-building",
    masterplanCoord: [-3.9, 2.8],
    massingProfile: "tower",
  },
  {
    slug: "otherside-resort",
    title: "Otherside Resort",
    filterCategory: "Resort Project",
    listingLabel: "Resort Project",
    buildingType: "Resort",
    location: "Hyderabad, Telangana, India",
    year: 2021,
    clientOrDeveloper: "Vijeta Group",
    featuredOnHome: true,
    image: "/images/projects/otherside-resort.jpg",
    aspectPreference: "landscape",
    width: 980,
    height: 551,
    sourceDetailUrl: "https://www.incredooarchitect.com/projects/otherside-resort",
    masterplanCoord: [-1.1, 2.6],
    massingProfile: "resort",
  },
  {
    slug: "shradha-metropolis",
    title: "Shradha Metropolis",
    filterCategory: "Township Project",
    listingLabel: "Smart Township Project",
    buildingType: "108-acre Smart City",
    location: "Moradabad, Uttar Pradesh, India",
    year: 2020,
    clientOrDeveloper: "Kalaskar Group",
    featuredOnHome: false,
    image: "/images/projects/shradha-metropolis.jpg",
    aspectPreference: "portrait",
    width: 980,
    height: 1470,
    sourceDetailUrl: "https://www.incredooarchitect.com/projects/shradha-metropolis",
    masterplanCoord: [1.8, 3.0],
    massingProfile: "township",
  },
  {
    slug: "metro-king-court",
    title: "Metro King Court",
    filterCategory: "Residential Project",
    listingLabel: "Residential Project",
    buildingType: "Residential Colony",
    location: "Cuttack, Odisha, India",
    year: 2022,
    clientOrDeveloper: "Metro Group",
    featuredOnHome: false,
    image: "/images/projects/metro-king-court.jpg",
    aspectPreference: "landscape",
    width: 980,
    height: 551,
    sourceDetailUrl: "https://www.incredooarchitect.com/projects/metro-king-court",
    masterplanCoord: [4.2, 3.2],
    massingProfile: "courtyard",
  },
];

export function getProjectBySlug(slug: string): ProjectItem | undefined {
  return PROJECTS.find((p) => p.slug === slug);
}

export function getRelatedProjects(current: ProjectItem, limit = 3): ProjectItem[] {
  const sameCategory = PROJECTS.filter(
    (p) => p.slug !== current.slug && p.filterCategory === current.filterCategory,
  );
  const others = PROJECTS.filter(
    (p) => p.slug !== current.slug && p.filterCategory !== current.filterCategory,
  );
  return [...sameCategory, ...others].slice(0, limit);
}
