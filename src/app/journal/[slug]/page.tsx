import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Check, ExternalLink } from "lucide-react";
import { getArticleBySlug, JOURNAL_ARTICLES } from "@/data/journal";
import { LazyPageSpatialBackdrop } from "@/components/three/LazyScenes";
import { ConsultationCTA, EditorialCard } from "@/components/EditorialCards";

export function generateStaticParams() {
  return JOURNAL_ARTICLES.map((article) => ({ slug: article.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const article = getArticleBySlug(slug);
  if (!article) return { title: "Article Not Found" };
  return {
    title: article.title,
    description: article.excerpt,
  };
}

export default async function JournalArticlePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const article = getArticleBySlug(slug);
  if (!article) notFound();

  const related = JOURNAL_ARTICLES.filter((a) => a.slug !== article.slug);

  return (
    <div className="pt-24">
      <article>
        <header className="relative overflow-hidden border-b border-charcoal-900/12 bg-stone-50 py-14 md:py-20">
          <LazyPageSpatialBackdrop motif="folios" theme="ivory" />
          <div className="relative z-10 mx-auto max-w-[1040px] px-6 md:px-10" data-reveal="fade-up">
            <Link
              href="/journal"
              className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.16em] text-stone-600 transition hover:text-bronze-500"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Back to Journal</span>
            </Link>

            <div className="mt-8 flex flex-wrap items-center gap-3 font-mono text-[11px] uppercase tracking-[0.16em] text-stone-600">
              <span className="text-bronze-500">{article.category}</span>
              <span>·</span>
              <span>{article.author}</span>
              <span>·</span>
              <span>{article.publishedLabel}</span>
              {article.updatedLabel && (
                <>
                  <span>·</span>
                  <span>{article.updatedLabel}</span>
                </>
              )}
              <span>·</span>
              <span>{article.readingTime}</span>
            </div>

            <h1 className="mt-4 font-display text-4xl font-light leading-[1.06] tracking-tight text-charcoal-900 md:text-6xl">
              {article.title}
            </h1>

            <p className="mt-6 text-lg leading-relaxed text-stone-600">{article.excerpt}</p>
          </div>
        </header>

        <div className="bg-stone-50 py-14 md:py-20">
          <div className="mx-auto max-w-[1040px] px-6 md:px-10">
            <div className="relative aspect-[16/9] overflow-hidden border border-charcoal-900/12 bg-stone-200">
              <Image
                src={article.coverImage}
                alt={article.title}
                fill
                priority
                className="object-cover"
              />
            </div>

            {/* Source-backed Key Points */}
            <div className="mt-12 border border-charcoal-900/15 bg-stone-100 p-7 md:p-8">
              <p className="font-mono-label text-bronze-500">Key Topics From Original Post</p>
              <ul className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2">
                {article.keyPoints.map((point) => (
                  <li key={point} className="flex items-start gap-2.5 text-sm text-charcoal-900">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-bronze-500" />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Article Sections */}
            <div className="mt-12 space-y-10">
              {article.sections.map((section) => (
                <section key={section.heading} className="border-t border-charcoal-900/10 pt-8">
                  <h2 className="font-display text-3xl font-normal text-charcoal-900">
                    {section.heading}
                  </h2>
                  <p className="mt-3 text-base leading-relaxed text-stone-600 md:text-lg">
                    {section.body}
                  </p>
                </section>
              ))}
            </div>

            <div className="mt-12 flex flex-wrap items-center justify-between gap-4 border-t border-charcoal-900/12 pt-6">
              <a
                href={article.sourceUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.16em] text-charcoal-900 hover:text-bronze-500"
              >
                <span>View Original Published Post</span>
                <ExternalLink className="h-3.5 w-3.5 text-bronze-500" />
              </a>
              <Link
                href="/xr-vr"
                className="font-mono text-xs uppercase tracking-[0.16em] text-bronze-500 hover:underline"
              >
                Explore 360° VR Concept Suite →
              </Link>
            </div>
          </div>
        </div>
      </article>

      {/* Related Articles */}
      <section className="border-t border-charcoal-900/12 bg-stone-100 py-16 md:py-20">
        <div className="mx-auto max-w-[1440px] px-6 md:px-10">
          <p className="font-mono-label text-bronze-500">Further Reading</p>
          <h2 className="mt-2 font-display text-4xl font-light text-charcoal-900">
            Related Journal Articles
          </h2>
          <div className="mt-8 grid grid-cols-1 gap-8 md:grid-cols-2" data-reveal-group>
            {related.map((rel, idx) => (
              <EditorialCard key={rel.slug} article={rel} index={idx} />
            ))}
          </div>
        </div>
      </section>

      <ConsultationCTA />
    </div>
  );
}
