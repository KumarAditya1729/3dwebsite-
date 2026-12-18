"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  DEFAULT_NAV_LINKS,
  SCROLL_SEQUENCE,
  computeCumulative,
  type NavJumpLink,
} from "@/data/convrseExperience";

const CUMULATIVE = computeCumulative(SCROLL_SEQUENCE);
const TOTAL_LEN = CUMULATIVE[CUMULATIVE.length - 1];

function getSequenceMetrics() {
  const el = document.querySelector<HTMLElement>("[data-scroll-sequence]");
  if (!el) return null;
  return {
    top: el.getBoundingClientRect().top + window.scrollY,
    maxScroll: el.offsetHeight - window.innerHeight,
  };
}

let activeScrollCancel: (() => void) | null = null;

export function smoothScrollToY(targetY: number) {
  activeScrollCancel?.();
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const startY = window.scrollY;
  const maxDocScroll = document.documentElement.scrollHeight - window.innerHeight;
  const clampedTarget = Math.max(0, Math.min(targetY, maxDocScroll));
  const delta = clampedTarget - startY;

  if (reduced || Math.abs(delta) < 2) {
    window.scrollTo(0, clampedTarget);
    return;
  }

  const duration = Math.min(1600, Math.max(600, 0.25 * Math.abs(delta)));
  const startTime = performance.now();
  let rafId = 0;

  const cancel = () => {
    cancelAnimationFrame(rafId);
    for (const ev of ["wheel", "touchstart", "keydown"] as const) {
      window.removeEventListener(ev, cancel);
    }
    if (activeScrollCancel === cancel) activeScrollCancel = null;
  };

  const step = (now: number) => {
    const t = Math.min(1, (now - startTime) / duration);
    const eased = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
    window.scrollTo(0, startY + delta * eased);
    if (t < 1) {
      rafId = requestAnimationFrame(step);
    } else {
      cancel();
    }
  };

  for (const ev of ["wheel", "touchstart", "keydown"] as const) {
    window.addEventListener(ev, cancel, { passive: true });
  }
  activeScrollCancel = cancel;
  rafId = requestAnimationFrame(step);
}

export function goToNavLink(link: NavJumpLink) {
  const performJump = () => {
    const navH = document.querySelector<HTMLElement>(".cnav__tab")?.offsetHeight ?? 0;
    let targetY: number | null = null;

    if (link.scene) {
      const idx = SCROLL_SEQUENCE.findIndex((s) => s.id === link.scene);
      const metrics = getSequenceMetrics();
      if (idx >= 0 && metrics) {
        const seqPos = CUMULATIVE[idx] + SCROLL_SEQUENCE[idx].scrollLength * (link.at ?? 0.4);
        targetY = metrics.top + (seqPos / TOTAL_LEN) * metrics.maxScroll;
      }
    } else if (link.section) {
      const el = document.getElementById(link.section);
      if (el) {
        targetY = el.getBoundingClientRect().top + window.scrollY - navH;
      }
    }

    if (targetY !== null) {
      smoothScrollToY(targetY);
    }
  };

  if (document.querySelector(".ghero")) {
    window.dispatchEvent(new Event("ghero:enter"));
    const started = performance.now();
    const wait = () => {
      if (document.querySelector(".ghero")) {
        if (performance.now() - started < 6000) requestAnimationFrame(wait);
      } else {
        performJump();
      }
    };
    requestAnimationFrame(wait);
    return;
  }

  performJump();
}

export function ConvrseBrandMark() {
  return (
    <span className="inline-flex items-center gap-2 text-[15px] font-medium tracking-[-0.02em] text-[#eaf6ff]">
      <svg
        width="18"
        height="18"
        viewBox="0 0 100 100"
        fill="none"
        aria-hidden="true"
        className="shrink-0"
      >
        <path
          d="M62 19.3A33 33 0 1 0 62 80.7A31 31 0 1 1 62 19.3Z"
          fill="#62d6ff"
        />
        <path
          d="M63.6 30.1A21 21 0 1 0 63.6 69.9A20 20 0 1 1 63.6 30.1Z"
          fill="#eaf6ff"
        />
      </svg>
      <span>
        incredoo<span className="text-[#62d6ff]">.ai</span>
      </span>
    </span>
  );
}

export function ConvrseNav({ links = DEFAULT_NAV_LINKS }: { links?: NavJumpLink[] }) {
  const tabRef = useRef<HTMLDivElement>(null);
  const [scrolled, setScrolled] = useState(false);
  const [activeIdx, setActiveIdx] = useState(-1);
  const [menuOpen, setMenuOpen] = useState(false);
  const [visible, setVisible] = useState(false);

  // Reveal nav once .xc and .ghero are gone
  useEffect(() => {
    let raf = 0;
    const check = () => {
      raf = 0;
      const ready = !document.querySelector(".sloader, .ghero, .xc");
      setVisible(ready);
      if (!ready) setMenuOpen(false);
    };
    check();
    const mo = new MutationObserver(() => {
      if (!raf) raf = requestAnimationFrame(check);
    });
    mo.observe(document.body, { childList: true, subtree: true });
    return () => {
      mo.disconnect();
      cancelAnimationFrame(raf);
    };
  }, []);

  // Track active scroll chapter
  useEffect(() => {
    let raf = 0;
    const update = () => {
      raf = 0;
      setScrolled(window.scrollY > 12);
      if (document.querySelector(".ghero")) {
        setActiveIdx(-1);
        return;
      }
      let nextIdx = -1;
      const metrics = getSequenceMetrics();
      if (metrics && metrics.maxScroll > 0) {
        const progress = (window.scrollY - metrics.top) / metrics.maxScroll;
        if (progress >= 0 && progress <= 1) {
          const seqPos = progress * TOTAL_LEN;
          links.forEach((item, idx) => {
            const sIdx = item.scene
              ? SCROLL_SEQUENCE.findIndex((s) => s.id === item.scene)
              : -1;
            if (sIdx >= 0 && seqPos >= CUMULATIVE[sIdx]) {
              nextIdx = idx;
            }
          });
        }
      }
      links.forEach((item, idx) => {
        if (!item.section) return;
        const el = document.getElementById(item.section);
        if (el && el.getBoundingClientRect().top <= 0.5 * window.innerHeight) {
          nextIdx = idx;
        }
      });
      setActiveIdx(nextIdx);
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [links]);

  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenuOpen(false);
    };
    const mq = window.matchMedia("(min-width: 1100px)");
    const onMq = () => {
      if (mq.matches) setMenuOpen(false);
    };
    window.addEventListener("keydown", onKey);
    mq.addEventListener("change", onMq);
    return () => {
      window.removeEventListener("keydown", onKey);
      mq.removeEventListener("change", onMq);
    };
  }, [menuOpen]);

  const handleSelect = useCallback((item: NavJumpLink) => {
    setMenuOpen(false);
    goToNavLink(item);
  }, []);

  return (
    <header
      className={`cnav${scrolled ? " is-scrolled" : ""}${menuOpen ? " is-open" : ""}${
        visible ? "" : " is-hidden"
      }`}
      inert={!visible}
    >
      <div ref={tabRef} className="cnav__tab">
        <span className="cnav__flare cnav__flare--l" aria-hidden="true" />
        <span className="cnav__flare cnav__flare--r" aria-hidden="true" />
        <nav className="cnav__bar" aria-label="Primary">
          <a
            href="#"
            className="cnav__logo"
            aria-label="Incredoo Spaces Home"
            onClick={(e) => {
              e.preventDefault();
              setMenuOpen(false);
              smoothScrollToY(0);
            }}
          >
            <ConvrseBrandMark />
          </a>

          <ul className="cnav__links">
            {links.map((item, idx) => (
              <li key={item.label}>
                <a
                  href={`#${item.scene ?? item.section}`}
                  className={`cnav__link${idx === activeIdx ? " is-active" : ""}`}
                  aria-current={idx === activeIdx ? "location" : undefined}
                  onClick={(e) => {
                    e.preventDefault();
                    handleSelect(item);
                  }}
                >
                  {item.label}
                </a>
              </li>
            ))}
          </ul>

          <button
            type="button"
            className="cnav__burger"
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            aria-expanded={menuOpen}
            aria-controls="cnav-menu"
            onClick={() => setMenuOpen((o) => !o)}
          >
            <span />
            <span />
          </button>
        </nav>
      </div>

      <div className="cnav__scrim" aria-hidden="true" onClick={() => setMenuOpen(false)} />

      <div id="cnav-menu" className="cnav__menu" inert={!menuOpen}>
        <ul>
          {links.map((item, idx) => (
            <li key={item.label} style={{ ["--i" as string]: idx }}>
              <a
                href={`#${item.scene ?? item.section}`}
                className={`cnav__menu-link${idx === activeIdx ? " is-active" : ""}`}
                onClick={(e) => {
                  e.preventDefault();
                  handleSelect(item);
                }}
              >
                <span className="cnav__menu-num">{String(idx + 1).padStart(2, "0")}</span>
                {item.label}
              </a>
            </li>
          ))}
        </ul>
      </div>
    </header>
  );
}
