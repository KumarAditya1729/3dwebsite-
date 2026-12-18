export interface NavJumpLink {
  label: string;
  scene?: string;
  section?: string;
  at?: number;
}

export interface TextTiming {
  enterStart: number;
  enterEnd: number;
  exitStart: number;
  exitEnd: number;
}

export interface SequenceBeat {
  text: string;
  accent?: string;
  position?: "bottom-left" | "bottom-right";
  timing: TextTiming;
}

export interface ScrollChapter {
  id: string;
  title: string;
  accent?: string;
  eyebrow?: string;
  copy?: string;
  position?: "bottom-left" | "bottom-right";
  cta?: string;
  ctaHref?: string;
  ctaSection?: string;
  ctaButton?: boolean;
  chips?: string[];
  progressiveItems?: string[];
  scrollLength: number;
  transitionIn: number;
  transitionOut: number;
  holdEnd?: number;
  textTiming?: TextTiming;
  beats?: SequenceBeat[];
  hasParticles?: boolean;
  hasIrisPortal?: boolean;
}

export interface ExperienceStop {
  id: string;
  number: string;
  title: string;
  label: string;
  caption: string;
  cameraPos: [number, number, number];
  cameraTarget: [number, number, number];
  dwellMs: number;
}

export const DEFAULT_TEXT_TIMING: TextTiming = {
  enterStart: 0.06,
  enterEnd: 0.24,
  exitStart: 0.78,
  exitEnd: 0.94,
};

export const SCROLL_PACE = 1.6;

export const DEFAULT_NAV_LINKS: NavJumpLink[] = [
  { label: "Reception", scene: "reception" },
  { label: "Brand Wall", scene: "brand-wall" },
  { label: "Location", scene: "location-map", at: 0.55 },
  { label: "AV Room", scene: "av-room" },
  { label: "Scale Model", scene: "scale-model" },
  { label: "VR", scene: "vr" },
  { label: "Meeting Room", scene: "meeting-room" },
];

export const SCROLL_SEQUENCE: ScrollChapter[] = [
  {
    id: "reception",
    title: "Every great experience begins at reception, with a conversation that matters.",
    accent: "reception",
    position: "bottom-left",
    cta: "Start the conversation →",
    ctaSection: "contact",
    ctaButton: true,
    scrollLength: 0.9,
    transitionIn: 0.12,
    transitionOut: 0.12,
    hasParticles: true,
  },
  {
    id: "brand-wall",
    title: "Turn your brand story into a space people want to explore.",
    accent: "brand story",
    position: "bottom-left",
    scrollLength: 1.0,
    transitionIn: 0.12,
    transitionOut: 0.12,
  },
  {
    id: "location-map",
    title: "See the world around your project, and understand where it truly belongs.",
    accent: "your project",
    position: "bottom-right",
    scrollLength: 3.4,
    transitionIn: 0.12,
    transitionOut: 0.12,
    textTiming: { enterStart: 0.38, enterEnd: 0.5, exitStart: 0.88, exitEnd: 0.96 },
    beats: [
      {
        text: "Every location tells a story. Project the future with us.",
        accent: "future",
        position: "bottom-left",
        timing: { enterStart: 0.04, enterEnd: 0.12, exitStart: 0.26, exitEnd: 0.34 },
      },
    ],
  },
  {
    id: "av-room",
    title: "Experience the project through an immersive AV experience.",
    accent: "immersive AV",
    position: "bottom-left",
    scrollLength: 2.2,
    transitionIn: 0.12,
    transitionOut: 0.12,
  },
  {
    id: "scale-model",
    title: "It starts as a blueprint. With the Scale Model, you can finally see the vision take shape.",
    accent: "Scale Model",
    position: "bottom-right",
    scrollLength: 2.2,
    transitionIn: 0.12,
    transitionOut: 0.12,
  },
  {
    id: "experience-center",
    title: "Touch the vision, explore its details, and discover what lies beyond with the Phygital Table.",
    accent: "Phygital Table",
    position: "bottom-left",
    scrollLength: 1.0,
    transitionIn: 0.12,
    transitionOut: 0.12,
  },
  {
    id: "vr",
    title: "Experience the future as though you’re already standing inside it.",
    accent: "future",
    position: "bottom-right",
    cta: "Enter VR →",
    ctaHref: "/xr-vr",
    ctaButton: true,
    scrollLength: 1.3,
    transitionIn: 0.12,
    transitionOut: 0.12,
    hasIrisPortal: true,
  },
  {
    id: "vr-walkthrough",
    title: "",
    scrollLength: 3.4,
    transitionIn: 0.12,
    transitionOut: 0.12,
    hasIrisPortal: true,
  },
  {
    id: "meeting-room",
    title: "Where every architectural vision is refined in our executive boardroom.",
    accent: "executive boardroom",
    eyebrow: "09 — Executive Meeting Room",
    position: "bottom-left",
    cta: "Explore the 3D Showroom →",
    ctaHref: "/showroom",
    ctaButton: true,
    scrollLength: 1.9,
    transitionIn: 0.14,
    transitionOut: 0,
    holdEnd: 0.2,
    textTiming: { enterStart: 0.06, enterEnd: 0.22, exitStart: 1, exitEnd: 1 },
  },
];

export function computeCumulative(sequence: ScrollChapter[] = SCROLL_SEQUENCE): number[] {
  const out = [0];
  for (const ch of sequence) {
    out.push(out[out.length - 1] + ch.scrollLength);
  }
  return out;
}

export const EXPERIENCE_STOPS: ExperienceStop[] = [
  {
    id: "entrance",
    number: "01",
    title: "Entry",
    label: "Reception",
    caption: "Welcome to Incredoo. Step inside the sunlit architectural lobby.",
    cameraPos: [0, 2.0, 14.2],
    cameraTarget: [0, 1.75, 5.5],
    dwellMs: 3600,
  },
  {
    id: "brand",
    number: "02",
    title: "Brand",
    label: "Brand Wall",
    caption: "Architectural photography and the identity behind every build.",
    cameraPos: [1.6, 2.15, 1.6],
    cameraTarget: [-5.6, 2.25, -3.2],
    dwellMs: 3600,
  },
  {
    id: "av",
    number: "03",
    title: "AV",
    label: "AV Room",
    caption: "Architectural development film, concrete podiums, and daylight studies in motion.",
    cameraPos: [-2.8, 2.4, -17.2],
    cameraTarget: [5.4, 2.25, -21.2],
    dwellMs: 3800,
  },
  {
    id: "model",
    number: "04",
    title: "Model",
    label: "Scale Model & Floors",
    caption: "Explore the 5-story structural cutaway tower and click any floor to inspect inside.",
    cameraPos: [-4.6, 4.1, -31.0],
    cameraTarget: [1.3, 2.75, -38.5],
    dwellMs: 4400,
  },
  {
    id: "location",
    number: "05",
    title: "Location",
    label: "Neighbourhood",
    caption: "Asphalt boulevards, landscaped courtyards, residences, and tree-lined avenues.",
    cameraPos: [-6.8, 6.8, -45.4],
    cameraTarget: [-6.8, 0.85, -54.8],
    dwellMs: 4000,
  },
  {
    id: "explore",
    number: "06",
    title: "Explore",
    label: "Inside Floor Suite",
    caption: "Step inside the furnished apartment floor overlooking the skyline terrace.",
    cameraPos: [3.8, 2.25, -69.35],
    cameraTarget: [-0.8, 1.35, -74.6],
    dwellMs: 4400,
  },
];

export const CLIENT_INSIGHTS_DATA = {
  eyebrow: "09 — Buyer Insights",
  title: "The Insights Behind\nEvery Buyer Intelligence",
  accent: "Buyer Intelligence",
  subtitle: "Real-time buyer insights from your Incredoo Experience Centre",
  stats: [
    {
      icon: "users" as const,
      label: "Total unique visitors",
      value: 1248,
      formatted: "1,248",
      trend: "18%",
      note: "vs last 7 days",
      spark: [14, 11, 12, 9, 10, 12, 13, 10, 11, 9, 10, 8, 7, 9, 6, 3],
    },
    {
      icon: "trend" as const,
      label: "Total visits / sessions",
      value: 2753,
      formatted: "2,753",
      trend: "22%",
      note: "vs last 7 days",
      spark: [13, 12, 10, 11, 13, 12, 10, 8, 9, 10, 8, 9, 7, 8, 5, 2],
    },
  ],
  hotLeads: {
    label: "Hot leads",
    value: 8,
    unit: "Buyers",
    note: "Showing high intent",
    caption: "Requested Site Visits",
    avatars: 6,
    extra: 3,
  },
  prefs: [
    {
      icon: "eye" as const,
      label: "Most viewed flat",
      headline: "13th Floor · 3 BHK",
      note: "42 buyer interactions",
      caption: "Highest of all",
      percent: 100,
      tone: "blue" as const,
    },
    {
      icon: "building" as const,
      label: "Floor & room-type preference",
      headline: "12th – 15th Floor",
      note: "3 BHK most preferred",
      caption: "of buyers",
      captionStrong: "63%",
      percent: 63,
      tone: "green" as const,
    },
    {
      icon: "view" as const,
      label: "View preference",
      headline: "Balcony & Exterior Views",
      note: "68% of buyers explored",
      caption: "High Interest",
      percent: 68,
      tone: "violet" as const,
    },
  ],
  live: "Insights updated in real-time",
};
