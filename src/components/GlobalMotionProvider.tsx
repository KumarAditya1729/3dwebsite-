"use client";

import { createContext, useCallback, useContext, useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import Lenis from "lenis";
import "lenis/dist/lenis.css";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ensureGsapRegistered, usePrefersReducedMotion } from "@/lib/motion";

interface MotionContextValue {
  scrollTo: (target: number | string | HTMLElement, options?: { duration?: number }) => void;
}

const MotionContext = createContext<MotionContextValue>({
  scrollTo: (target) => {
    if (typeof window === "undefined") return;
    if (typeof target === "number") {
      window.scrollTo({ top: target, behavior: "smooth" });
    } else if (typeof target === "string") {
      document.querySelector(target)?.scrollIntoView({ behavior: "smooth" });
    } else {
      target.scrollIntoView({ behavior: "smooth" });
    }
  },
});

export function useMotion() {
  return useContext(MotionContext);
}

const REVEAL_PRESETS: Record<string, gsap.TweenVars> = {
  "fade-up": { y: 28, opacity: 0 },
  "blur-in": { y: 18, opacity: 0, filter: "blur(6px)" },
  scale: { scale: 0.97, opacity: 0 },
  "slide-left": { x: 36, opacity: 0 },
  "slide-right": { x: -36, opacity: 0 },
};

export function GlobalMotionProvider({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const reducedMotion = usePrefersReducedMotion();
  const lenisRef = useRef<Lenis | null>(null);

  // Single unified Lenis instance synced with GSAP ticker & ScrollTrigger
  useEffect(() => {
    if (reducedMotion || pathname === "/") {
      lenisRef.current = null;
      return;
    }

    const gsap = ensureGsapRegistered();
    const lenis = new Lenis({
      lerp: 0.085,
      smoothWheel: true,
      wheelMultiplier: 0.92,
      anchors: true,
    });
    lenisRef.current = lenis;

    const onScroll = () => ScrollTrigger.update();
    lenis.on("scroll", onScroll);

    const tick = (time: number) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    const onLoad = () => ScrollTrigger.refresh();
    window.addEventListener("load", onLoad);

    return () => {
      window.removeEventListener("load", onLoad);
      gsap.ticker.remove(tick);
      lenis.off("scroll", onScroll);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, [reducedMotion, pathname]);

  // Route-scoped GSAP ScrollTrigger reveals ([data-reveal], [data-reveal-group], [data-rule-reveal])
  useEffect(() => {
    const gsap = ensureGsapRegistered();

    // Reset scroll synchronously on navigation unless navigating to an anchor hash
    if (!window.location.hash) {
      if (lenisRef.current) {
        lenisRef.current.scrollTo(0, { immediate: true });
      }
      window.scrollTo({ top: 0, behavior: "auto" });
    }

    ScrollTrigger.clearScrollMemory();

    if (reducedMotion) {
      gsap.set("[data-reveal], [data-reveal-item], [data-rule-reveal]", {
        clearProps: "all",
      });
      return;
    }

    const revealedSet = new WeakSet<Element>();
    const pendingBelowFold = new Set<HTMLElement>();

    const ctx = gsap.context(() => {
      const vh = window.innerHeight || 900;

      // Staggered group reveals
      gsap.utils.toArray<HTMLElement>("[data-reveal-group]").forEach((group) => {
        const items = Array.from(group.querySelectorAll<HTMLElement>("[data-reveal-item]"));
        if (!items.length) return;

        const rect = group.getBoundingClientRect();
        if (rect.bottom < 0) {
          // Already scrolled past (e.g., anchor hash navigation): keep immediately visible
          items.forEach((el) => revealedSet.add(el));
          gsap.set(items, { clearProps: "transform,opacity,filter" });
          return;
        }

        const play = () => {
          items.forEach((el) => {
            revealedSet.add(el);
            pendingBelowFold.delete(el);
          });
          gsap.fromTo(
            items,
            { y: 24, opacity: 0 },
            {
              y: 0,
              opacity: 1,
              duration: 0.8,
              ease: "power3.out",
              stagger: 0.07,
              overwrite: "auto",
              clearProps: "transform,opacity,filter",
            },
          );
        };

        if (rect.top <= vh * 0.92) {
          play();
        } else {
          gsap.set(items, { y: 24, opacity: 0 });
          items.forEach((el) => pendingBelowFold.add(el));
          ScrollTrigger.create({
            trigger: group,
            start: "top 92%",
            once: true,
            onEnter: play,
            onEnterBack: play,
          });
        }
      });

      // Individual section / element reveals
      gsap.utils
        .toArray<HTMLElement>("[data-reveal]:not([data-reveal-item])")
        .forEach((el) => {
          const kind = el.dataset.reveal || "fade-up";
          const fromVars = REVEAL_PRESETS[kind] ?? REVEAL_PRESETS["fade-up"];
          const delay = Number(el.dataset.revealDelay || 0);
          const rect = el.getBoundingClientRect();

          if (rect.bottom < 0) {
            revealedSet.add(el);
            gsap.set(el, { clearProps: "transform,opacity,filter" });
            return;
          }

          const play = () => {
            if (revealedSet.has(el)) return;
            revealedSet.add(el);
            pendingBelowFold.delete(el);
            gsap.fromTo(
              el,
              { ...fromVars },
              {
                y: 0,
                x: 0,
                scale: 1,
                opacity: 1,
                filter: "blur(0px)",
                duration: 0.8,
                delay,
                ease: "power3.out",
                overwrite: "auto",
                clearProps: "transform,opacity,filter",
              },
            );
          };

          if (rect.top <= vh * 0.92) {
            play();
          } else {
            gsap.set(el, fromVars);
            pendingBelowFold.add(el);
            ScrollTrigger.create({
              trigger: el,
              start: "top 92%",
              once: true,
              onEnter: play,
              onEnterBack: play,
            });
          }
        });

      // Architectural hairline rule draws
      gsap.utils.toArray<HTMLElement>("[data-rule-reveal]").forEach((rule) => {
        const rect = rule.getBoundingClientRect();
        if (rect.bottom < 0) {
          gsap.set(rule, { clearProps: "transform" });
          return;
        }
        const play = () => {
          gsap.fromTo(
            rule,
            { scaleX: 0, transformOrigin: "left center" },
            {
              scaleX: 1,
              duration: 0.85,
              ease: "power3.out",
              overwrite: "auto",
              clearProps: "transform",
            },
          );
        };
        if (rect.top <= vh * 0.94) {
          play();
        } else {
          gsap.set(rule, { scaleX: 0, transformOrigin: "left center" });
          ScrollTrigger.create({
            trigger: rule,
            start: "top 94%",
            once: true,
            onEnter: play,
            onEnterBack: play,
          });
        }
      });
    });

    // Safety net: IntersectionObserver guarantees no element in viewport can ever stay opacity: 0
    let io: IntersectionObserver | null = null;
    if (typeof IntersectionObserver !== "undefined" && pendingBelowFold.size > 0) {
      io = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            const target = entry.target as HTMLElement;
            io?.unobserve(target);
            if (revealedSet.has(target)) return;
            revealedSet.add(target);
            pendingBelowFold.delete(target);
            gsap.to(target, {
              y: 0,
              x: 0,
              scale: 1,
              opacity: 1,
              filter: "blur(0px)",
              duration: 0.7,
              ease: "power3.out",
              overwrite: "auto",
              clearProps: "transform,opacity,filter",
            });
          });
        },
        { threshold: 0.05 },
      );
      pendingBelowFold.forEach((el) => io?.observe(el));
    }

    // Refresh ScrollTrigger whenever lazy 3D canvases or images alter document height
    let refreshRaf = 0;
    const scheduleRefresh = () => {
      if (refreshRaf) return;
      refreshRaf = window.requestAnimationFrame(() => {
        refreshRaf = 0;
        ScrollTrigger.refresh();
      });
    };

    const ro =
      typeof ResizeObserver !== "undefined" ? new ResizeObserver(scheduleRefresh) : null;
    ro?.observe(document.body);
    scheduleRefresh();

    return () => {
      if (refreshRaf) window.cancelAnimationFrame(refreshRaf);
      ro?.disconnect();
      io?.disconnect();
      ctx.revert();
    };
  }, [pathname, reducedMotion]);

  const scrollTo = useCallback(
    (target: number | string | HTMLElement, options?: { duration?: number }) => {
      if (lenisRef.current) {
        lenisRef.current.scrollTo(target, { duration: options?.duration ?? 1.2 });
      } else if (typeof target === "number") {
        window.scrollTo({ top: target, behavior: reducedMotion ? "auto" : "smooth" });
      } else if (typeof target === "string") {
        document
          .querySelector(target)
          ?.scrollIntoView({ behavior: reducedMotion ? "auto" : "smooth" });
      } else {
        target.scrollIntoView({ behavior: reducedMotion ? "auto" : "smooth" });
      }
    },
    [reducedMotion],
  );

  return <MotionContext.Provider value={{ scrollTo }}>{children}</MotionContext.Provider>;
}
