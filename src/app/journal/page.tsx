import type { Metadata } from "next";
import { JOURNAL_ARTICLES } from "@/data/journal";
import { LazyPageSpatialBackdrop } from "@/components/three/LazyScenes";
import { ConsultationCTA, EditorialCard } from "@/components/EditorialCards";

export const metadata: Metadata = {
  title: "Journal",
  description:
    "Editorial insights from Incredoo Architects on virtual reality in interior design, online residential architecture in India, and 360 VR project presentations.",
};

export default function JournalPage() {
  return (
    <div className="pt-24">
      <section className="relative overflow-hidden border-b border-charcoal-900/12 bg-stone-50 py-16 md:py-24">
        <LazyPageSpatialBackdrop motif="folios" theme="ivory" />
        <div className="relative z-10 mx-auto max-w-[1440px] px-6 md:px-10" data-reveal="fade-up">
          <p className="font-mono-label text-bronze-500">Journal · Three Verified Essays</p>
          <h1 className="mt-4 max-w-4xl font-display text-5xl font-light leading-[1.02] tracking-tight text-charcoal-900 md:text-6xl lg:text-7xl">
            Perspectives on Spatial Visualization &amp; Residential Architecture
          </h1>
          <p className="mt-5 max-w-2xl text-base leading-relaxed text-stone-600">
            Articles from Incredoo Architects examining how 360° VR walkthroughs, AR/VR design
            suites, and remote architectural collaboration improve clarity before construction.
          </p>
        </div>
      </section>

      <section className="bg-stone-100 py-20 md:py-24">
        <div className="mx-auto max-w-[1440px] px-6 md:px-10">
          <div className="grid grid-cols-1 gap-8 md:grid-cols-3" data-reveal-group>
            {JOURNAL_ARTICLES.map((article, idx) => (
              <EditorialCard key={article.slug} article={article} index={idx} />
            ))}
          </div>
        </div>
      </section>

      <ConsultationCTA />
    </div>
  );
}
