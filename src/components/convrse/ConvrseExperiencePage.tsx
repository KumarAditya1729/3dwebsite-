"use client";

import React, { Component, useCallback, useEffect, useState, type ReactNode } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { ConvrseNav } from "./ConvrseNav";
import { ExperienceCentreIntro } from "./ExperienceCentreIntro";
import { GalaxyHero } from "./GalaxyHero";
import { BuyerInsights } from "./BuyerInsights";
import { ConvrseContact } from "./ConvrseContact";
import { ConvrseFooter } from "./ConvrseFooter";

const ScrollSequence = dynamic(
  () => import("./ScrollSequence").then((m) => m.ScrollSequence),
  { ssr: false }
);

class ExperienceErrorBoundary extends Component<
  { children: ReactNode; fallback: ReactNode },
  { hasError: boolean }
> {
  state = { hasError: false };
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  componentDidCatch(err: unknown) {
    console.warn("[ExperienceErrorBoundary] Recovered from client error:", err);
  }
  render() {
    return this.state.hasError ? this.props.fallback : this.props.children;
  }
}

export function ConvrseExperiencePage() {
  const [introComplete, setIntroComplete] = useState(false);
  const [scrollActive, setScrollActive] = useState(false);

  const handleIntroComplete = useCallback(() => {
    window.scrollTo(0, 0);
    setIntroComplete(true);
  }, []);

  const handleHeroEntering = useCallback(() => {
    setScrollActive(true);
  }, []);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  const staticFallback = (
    <section className="relative flex min-h-screen flex-col items-center justify-center bg-[#04070d] px-6 py-24 text-center text-white">
      <p className="text-xs uppercase tracking-[0.26em] text-[#62d6ff]">
        Incredoo Architects Studio
      </p>
      <h1 className="mt-4 max-w-2xl text-3xl font-light leading-tight sm:text-5xl">
        Architecture, Interiors &amp; 360° Spatial Visualization.
      </h1>
      <p className="mt-4 max-w-xl text-sm text-neutral-400">
        Explore our 5-story architectural showcase, interactive interior suites, and verified project portfolio below.
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-4">
        <Link
          href="/showroom"
          className="rounded-full bg-[#62d6ff] px-6 py-3 text-xs font-medium uppercase tracking-wider text-[#02101d]"
        >
          Open 3D Tower Showroom →
        </Link>
        <Link
          href="/projects"
          className="rounded-full border border-white/25 px-6 py-3 text-xs uppercase tracking-wider text-white"
        >
          View Projects
        </Link>
      </div>
    </section>
  );

  return (
    <div className="convrse-shell bg-black text-white">
      <ExperienceErrorBoundary fallback={staticFallback}>
        {!introComplete && <ExperienceCentreIntro onComplete={handleIntroComplete} />}
      </ExperienceErrorBoundary>

      <main className="bg-black">
        <ConvrseNav />
        <ExperienceErrorBoundary fallback={staticFallback}>
          {introComplete && (
            <GalaxyHero
              scrollHint="Scroll Down"
              onEntering={handleHeroEntering}
              onExited={handleHeroEntering}
            />
          )}
          {introComplete && <ScrollSequence active={scrollActive} />}
        </ExperienceErrorBoundary>
        <BuyerInsights />
        <ConvrseContact />
        <ConvrseFooter />
      </main>
    </div>
  );
}
