export type ServiceSceneType = "massing" | "reveal" | "interior" | "material" | "xr" | "walkthrough";

export interface ServiceItem {
  slug: string;
  index: string;
  title: string;
  tagline: string;
  homepageSummary: string;
  description: string;
  deliverables: string[];
  applicability: string[];
  pricingNote: string;
  locationLabel: string;
  sceneType: ServiceSceneType;
  sourceUrl: string;
}

export const SERVICES: ServiceItem[] = [
  {
    slug: "initial-architectural-consultation",
    index: "01",
    title: "Initial Architectural Consultation",
    tagline: "Expert design, spatial planning & budget guidance.",
    homepageSummary: "Expert design, spatial planning & budget guidance",
    description:
      "A focused first consultation to discuss your project vision, review site requirements, explore layout opportunities, and evaluate structural possibilities, preliminary budget estimates, and local building regulations.",
    deliverables: [
      "Project vision and site-requirement review",
      "Layout opportunity and spatial feasibility discussion",
      "Structural possibility and preliminary budget guidance",
      "Local building-regulation orientation",
    ],
    applicability: ["Residential homes", "Luxury villas", "Sustainable commercial spaces"],
    pricingNote: "As Per Discussion",
    // Duration omitted intentionally due to 45-min vs 1-hr mismatch in source scrape
    locationLabel: "Gole Bazar / Napier Town Studio, Jabalpur & Online Across India",
    sceneType: "massing",
    sourceUrl: "https://www.incredooarchitect.com/service-page/initial-architectural-consultation",
  },
  {
    slug: "architecture-design-drawings",
    index: "02",
    title: "Architecture Design & Drawings",
    tagline: "Get state-of-the-art designs for your required projects.",
    homepageSummary: "State-of-the-art designs for required projects",
    description:
      "Comprehensive architectural design services including 2D layouts, spatial planning, and 3D elevation designs for residential houses and commercial complexes—grounded in site-requirement evaluation, custom floor-plan concepts, and local building-regulation compliance.",
    deliverables: [
      "Site-requirement evaluation and spatial zoning",
      "Custom 2D floor-plan concepts and working layouts",
      "3D elevation studies and architectural form development",
      "Local building-regulation compliance documentation",
    ],
    applicability: ["Residential houses", "Apartment buildings", "Commercial complexes"],
    pricingNote: "As Per Discussion",
    locationLabel: "Jabalpur Studio & Online Across India",
    sceneType: "reveal",
    sourceUrl: "https://www.incredooarchitect.com/service-page/architecture-design-drawings",
  },
  {
    slug: "interior-design-services",
    index: "03",
    title: "Interior Design Services",
    tagline: "Personalized and collaborative interior design for home or corporate spaces.",
    homepageSummary: "Personalized and collaborative design for home or corporate spaces",
    description:
      "Customized interior layouts balancing luxury, aesthetics, and everyday functionality across living rooms, modular kitchens, bedrooms, and corporate offices—incorporating mood boards, curated material selection, smart lighting concepts, and custom furniture layouts.",
    deliverables: [
      "Mood boards and coordinated architectural material palettes",
      "Custom furniture layouts for living, bedroom, and kitchen zones",
      "Smart and indirect architectural lighting concepts",
      "Residential and corporate interior spatial planning",
    ],
    applicability: ["Living rooms", "Modular kitchens", "Bedrooms", "Corporate offices"],
    pricingNote: "As Per Discussion",
    locationLabel: "Jabalpur Studio & Across India",
    sceneType: "interior",
    sourceUrl: "https://www.incredooarchitect.com/service-page/interior-design-services",
  },
  {
    slug: "construction-management-supervision",
    index: "04",
    title: "Construction Management & Supervision",
    tagline: "Turnkey site supervision and end-to-end execution for your peace of mind.",
    homepageSummary: "Turnkey site supervision and end-to-end execution",
    description:
      "End-to-end construction management and site supervision bridging architectural drawings and on-site execution—with disciplined material-quality checks, contractor workflow coordination, timeline tracking, material-cost optimization, and strict adherence to design specifications and local building standards.",
    deliverables: [
      "Material-quality inspections and specification adherence",
      "Contractor workflow coordination and site supervision",
      "Timeline tracking and transparent execution reporting",
      "Material-cost optimization and local building-standard compliance",
    ],
    applicability: ["Private residences", "Multi-storey apartments", "Commercial builds"],
    pricingNote: "As Per Discussion",
    locationLabel: "On-Site & Studio Coordination, India",
    sceneType: "material",
    sourceUrl: "https://www.incredooarchitect.com/service-page/construction-management-supervision",
  },
  {
    slug: "360-vr-architectural-tours",
    index: "05",
    title: "360 VR Architectural Tours",
    tagline: "Step inside your future space with fully immersive 3D walkthroughs.",
    homepageSummary: "Immersive 3D walkthroughs",
    description:
      "Interactive 360° VR tours enabling clients, investors, and homeowners to visualize interiors and exteriors before construction—evaluating furniture details, surface textures, lighting configurations, and surrounding site views across VR headsets and mobile devices.",
    deliverables: [
      "Interactive 360° VR architectural scenes and spatial walkthroughs",
      "Real-scale inspection of furniture, textures, and daylighting",
      "Multi-viewpoint lighting configurations and surrounding context",
      "Presentation-ready assets for headsets, web, and mobile devices",
    ],
    applicability: ["Real-estate marketing", "Premium residential designs", "Commercial proposals"],
    pricingNote: "As Per Discussion",
    locationLabel: "Incredoo VR Design Suite & Remote",
    sceneType: "xr",
    sourceUrl: "https://www.incredooarchitect.com/service-page/360-vr-architectural-tours",
  },
  {
    slug: "architectural-animations-films",
    index: "06",
    title: "Architectural Animations & Films",
    tagline: "High-quality cinematic walkthroughs and 3D architectural rendering.",
    homepageSummary: "Cinematic walkthroughs and 3D architectural rendering",
    description:
      "High-resolution 3D animation films and cinematic architectural walkthroughs crafted for developers, builders, and private clients—showcasing natural lighting, physically accurate materials, site landscaping, interior proportions, investor presentations, and commercial flythroughs.",
    deliverables: [
      "Cinematic 3D architectural flythroughs and narrative films",
      "Photorealistic daylight, golden-hour, and dusk rendering",
      "Landscape, water-court, and interior spatial sequencing",
      "Investor pitch reels and real-estate launch visuals",
    ],
    applicability: ["Developers & builders", "Investor presentations", "Commercial flythroughs"],
    pricingNote: "As Per Discussion",
    locationLabel: "Studio Production & Remote Delivery",
    sceneType: "walkthrough",
    sourceUrl: "https://www.incredooarchitect.com/service-page/architectural-animations-films",
  },
];
