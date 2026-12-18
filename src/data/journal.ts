export interface JournalArticle {
  slug: string;
  title: string;
  author: string;
  publishedLabel: string;
  updatedLabel?: string;
  readingTime: string;
  category: string;
  excerpt: string;
  keyPoints: string[];
  sections: {
    heading: string;
    body: string;
  }[];
  coverImage: string;
  sourceUrl: string;
}

export const JOURNAL_ARTICLES: JournalArticle[] = [
  {
    slug: "using-vr-technology-in-interior-design-to-transform-spaces",
    title: "The Impact of Virtual Reality on Interior Design",
    author: "Incredoo Architects",
    publishedLabel: "Oct 2",
    updatedLabel: "Updated Oct 13",
    readingTime: "4 min read",
    category: "Spatial Technology & Interiors",
    excerpt:
      "How interactive VR walkthroughs let clients step inside digital rooms at real scale—evaluating colors, custom furniture fit, and lighting before construction begins.",
    keyPoints: [
      "VR lets clients step inside a digital version of a room or building before execution.",
      "Visual clarity: experience colors, furniture, and lighting at real scale.",
      "Better decisions: identify design flaws early to reduce costly on-site rework.",
      "Interactive exploration improves client feedback and accelerates stakeholder approvals.",
      "Practical applications span space planning, material selection, lighting design, and custom furniture fit.",
      "Accessible via VR headsets or mobile devices through the Incredoo Architects’ VR Design Suite.",
    ],
    sections: [
      {
        heading: "Stepping Inside Before Execution",
        body: "Conventional 2D drawings and isolated perspective renders often leave room for interpretation when assessing spatial volume and circulation. Virtual reality lets clients step inside a digital model of a room or building and experience proportion directly before site work starts.",
      },
      {
        heading: "Visual Clarity Across Color, Furniture & Light",
        body: "When finishes, custom furniture dimensions, and natural or architectural lighting are experienced together at real scale, homeowners and corporate teams gain immediate clarity. Material combinations and lighting atmospheres can be tested side-by-side without guesswork.",
      },
      {
        heading: "Earlier Decisions, Faster Stakeholder Alignment",
        body: "Detecting spatial mismatches or sightline issues during virtual review avoids expensive revisions once civil or carpentry work is underway. Through the Incredoo Architects’ VR Design Suite, stakeholders can review models on VR headsets or mobile devices, accelerating approvals with confidence.",
      },
    ],
    coverImage: "/images/concept/hero-pavilion.jpg",
    sourceUrl:
      "https://www.incredooarchitect.com/post/using-vr-technology-in-interior-design-to-transform-spaces",
  },
  {
    slug: "top-online-residential-architects-in-india",
    title: "Top Online Residential Architects in India",
    author: "Incredoo Architects",
    publishedLabel: "Sep 3",
    readingTime: "4 min read",
    category: "Residential Practice",
    excerpt:
      "How online architectural consultations, 3D modeling, and AR/VR walkthroughs enable seamless residential collaboration across cities in India.",
    keyPoints: [
      "Online architecture consultations and structured remote collaboration across India.",
      "Convenience: connect directly with architectural specialists from anywhere in India.",
      "Access to dedicated architectural and visualization expertise beyond local geography.",
      "Potential cost efficiencies from reduced travel and studio overhead.",
      "AR/VR and 3D modeling deliver virtual walkthroughs prior to construction.",
      "Faster communication cycles, clearer approvals, and coordinated revisions.",
    ],
    sections: [
      {
        heading: "Collaboration Beyond Local Geography",
        body: "Homeowners building across India increasingly seek architectural expertise without being constrained by city boundaries. Online consultations bring site evaluation, floor-plan concepts, and elevation design together through structured remote workflows.",
      },
      {
        heading: "Shared Understanding Through 3D & AR/VR",
        body: "Remote collaboration relies on visual precision. By pairing 2D planning with 3D modeling and AR/VR walkthroughs, clients can inspect layouts, elevations, and spatial flow remotely before committing to construction drawings.",
      },
      {
        heading: "Streamlined Approvals & Practical Efficiency",
        body: "Digital review sessions shorten feedback loops between client, architect, and project team—reducing unnecessary travel overhead while keeping revisions transparent and well-documented from initial brief through execution.",
      },
    ],
    coverImage: "/images/projects/maharaja-mansion.jpg",
    sourceUrl:
      "https://www.incredooarchitect.com/post/top-online-residential-architects-in-india",
  },
  {
    slug: "booking-a-360-vr-project-presentation-step-into-the-future-of-design",
    title: "Booking a 360 VR Project Presentation: Step Into the Future of Design",
    author: "Incredoo Architects",
    publishedLabel: "Sep 3",
    readingTime: "3 min read",
    category: "360° Visualization",
    excerpt:
      "Why booking an interactive 360° VR presentation empowers homeowners, developers, and investors to validate scale and design intent prior to site work.",
    keyPoints: [
      "360° presentations allow users to explore a proposed home or office before construction.",
      "Immersive spatial context clarifies true room scale, volume, and adjacency.",
      "Early issue detection supports informed, timely architectural decisions.",
      "Interactive presentations strengthen client and investor engagement.",
      "Clearer upfront visualization reduces time and costs tied to late design changes.",
    ],
    sections: [
      {
        heading: "Understanding True Scale & Adjacency",
        body: "Whether evaluating a private residence or a commercial workplace, understanding how rooms connect in three dimensions is difficult from flat plans alone. A 360° VR presentation places viewers inside the proposed environment at human eye level.",
      },
      {
        heading: "Reducing Late-Stage Construction Changes",
        body: "Reviewing spatial flow, openings, and finishes interactively before construction minimizes surprises on site. Clients and stakeholders can raise questions early, keeping schedules and material decisions aligned.",
      },
    ],
    coverImage: "/images/projects/opalz-danube-properties.jpg",
    sourceUrl:
      "https://www.incredooarchitect.com/post/booking-a-360-vr-project-presentation-step-into-the-future-of-design",
  },
];

export function getArticleBySlug(slug: string): JournalArticle | undefined {
  return JOURNAL_ARTICLES.find((article) => article.slug === slug);
}
