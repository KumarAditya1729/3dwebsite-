"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import { CLIENT_INSIGHTS_DATA } from "@/data/convrseExperience";

const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v));
const smoothstep = (a: number, b: number, x: number) => {
  if (a === b) return x < a ? 0 : 1;
  const t = clamp((x - a) / (b - a), 0, 1);
  return t * t * (3 - 2 * t);
};

function staggerRange([start, end]: [number, number], idx: number, total: number): string {
  const span = end - start;
  const spread = total > 1 ? 0.45 * span : 0;
  const s = total > 1 ? start + (spread * idx) / (total - 1) : start;
  return `${s.toFixed(3)} ${(s + (span - spread)).toFixed(3)}`;
}

const rangeStr = ([a, b]: [number, number]) => `${a} ${b}`;

const R_INTRO: [number, number] = [0.02, 0.12];
const R_WORDS: [number, number] = [0.04, 0.22];
const R_SUB: [number, number] = [0.16, 0.26];
const R_STATS: [number, number] = [0.24, 0.38];
const R_PREFS: [number, number] = [0.3, 0.56];
const R_LEADS: [number, number] = [0.5, 0.62];
const R_LIVE: [number, number] = [0.6, 0.7];

function InsightIcon({ name }: { name: string }) {
  const props = {
    width: "100%",
    height: "100%",
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.7,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    "aria-hidden": true,
  };
  switch (name) {
    case "chart":
      return (
        <svg {...props}>
          <path d="M5 20v-6M9.5 20V8M14 20v-9M18.5 20V5" />
        </svg>
      );
    case "users":
      return (
        <svg {...props}>
          <circle cx="9" cy="8" r="3.2" />
          <path d="M3.5 19c.6-3.2 2.8-5 5.5-5s4.9 1.8 5.5 5" />
          <circle cx="16.5" cy="9" r="2.6" />
          <path d="M16 14.2c2.4.1 4 1.7 4.5 4.3" />
        </svg>
      );
    case "trend":
      return (
        <svg {...props}>
          <path d="M4 17l5.5-5.5 3.5 3.5L20 8" />
          <path d="M15 8h5v5" />
        </svg>
      );
    case "eye":
      return (
        <svg {...props}>
          <path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z" />
          <circle cx="12" cy="12" r="3" />
        </svg>
      );
    case "building":
      return (
        <svg {...props}>
          <path d="M5 21V4h9v17M14 9h5v12M3 21h18" />
          <path d="M8 8h3M8 11.5h3M8 15h3M16.5 13h.01M16.5 16.5h.01" />
        </svg>
      );
    case "view":
      return (
        <svg {...props}>
          <path d="M3 18l5.5-7 3.5 4.5 2.5-3L21 18z" />
          <path d="M3 21h18" />
        </svg>
      );
    case "flame":
      return (
        <svg viewBox="0 0 24 24" width="100%" height="100%" aria-hidden="true">
          <defs>
            <linearGradient id="insights-flame" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#ffb547" />
              <stop offset="1" stopColor="#ff5a1f" />
            </linearGradient>
          </defs>
          <path
            fill="url(#insights-flame)"
            d="M12.4 2.5c.4 3-1.6 4.6-3 6.3C8 10.5 7 12.1 7 14.4 7 17.6 9.3 20 12.2 20s5-2.2 5-5.3c0-2.2-1-3.7-2-4.7.1 1.5-.5 2.6-1.5 3 .5-3.3-.4-7.5-1.3-10.5z"
          />
        </svg>
      );
    case "person":
      return (
        <svg viewBox="0 0 24 24" width="100%" height="100%" fill="currentColor" aria-hidden="true">
          <circle cx="12" cy="9" r="3.6" />
          <path d="M5 20c.8-3.8 3.6-5.6 7-5.6s6.2 1.8 7 5.6z" />
        </svg>
      );
    default:
      return null;
  }
}

function Sparkline({ points, id, r }: { points: number[]; id: string; r: string }) {
  const max = Math.max(...points);
  const min = Math.min(...points);
  const coords = points.map(
    (v, i) => [(i / (points.length - 1)) * 200, 2 + ((v - min) / (max - min || 1)) * 20] as const,
  );
  let d = `M${coords[0][0]},${coords[0][1]}`;
  for (let i = 0; i < coords.length - 1; i++) {
    const [x0, y0] = coords[Math.max(0, i - 1)];
    const [x1, y1] = coords[i];
    const [x2, y2] = coords[i + 1];
    const [x3, y3] = coords[Math.min(coords.length - 1, i + 2)];
    d += ` C${x1 + (x2 - x0) / 6},${y1 + (y2 - y0) / 6} ${x2 - (x3 - x1) / 6},${
      y2 - (y3 - y1) / 6
    } ${x2},${y2}`;
  }
  return (
    <svg className="insights__spark" viewBox="0 0 200 26" preserveAspectRatio="none" aria-hidden="true">
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#3b6cff" stopOpacity="0.35" />
          <stop offset="1" stopColor="#3b6cff" stopOpacity="0" />
        </linearGradient>
      </defs>
      <path data-r={r} data-kind="fade" d={`${d} L200,26 L0,26 Z`} fill={`url(#${id})`} />
      <path
        data-r={r}
        data-kind="draw"
        d={d}
        pathLength={1}
        strokeDasharray="1"
        fill="none"
        stroke="#3f74ff"
        strokeWidth="1.6"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  );
}

function ProgressBar({
  percent,
  tone,
  label,
  r,
}: {
  percent: number;
  tone: "blue" | "green" | "violet";
  label: string;
  r: string;
}) {
  return (
    <div className="insights__bar-row">
      <div
        className="insights__bar"
        role="progressbar"
        aria-valuenow={percent}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={label}
      >
        <span
          data-r={r}
          data-kind="bar"
          data-to={percent}
          className={`insights__bar-fill insights__bar-fill--${tone}`}
        />
      </div>
      <span className="insights__bar-pct" data-r={r} data-kind="count" data-to={percent} data-suffix="%">
        {percent}%
      </span>
    </div>
  );
}

export function BuyerInsights() {
  const sectionRef = useRef<HTMLElement>(null);
  const bgRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;
    const fmt = new Intl.NumberFormat("en-US");
    const targets = Array.from(section.querySelectorAll<HTMLElement>("[data-r]")).map((el) => {
      const [a, b] = (el.dataset.r ?? "0 0").split(" ").map(Number);
      return {
        el,
        a,
        b,
        kind: el.dataset.kind ?? "rise",
        to: Number(el.dataset.to ?? 0),
        suffix: el.dataset.suffix ?? "",
      };
    });

    const mqMobile = window.matchMedia("(max-width: 900px)");
    const mqReduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    let raf = 0;

    const applyItem = (item: (typeof targets)[number], t: number) => {
      const s = item.el.style;
      switch (item.kind) {
        case "bar":
          s.width = `${t * item.to}%`;
          break;
        case "count":
          item.el.textContent = fmt.format(Math.round(t * item.to)) + item.suffix;
          break;
        case "draw":
          s.strokeDashoffset = String(1 - t);
          break;
        case "fade":
          s.opacity = String(t);
          break;
        case "word":
          s.opacity = String(t);
          s.transform = `translate3d(0, ${(1 - t) * 18}px, 0)`;
          break;
        default:
          s.opacity = String(t);
          s.transform = t >= 1 ? "none" : `translate3d(0, ${(1 - t) * 28}px, 0)`;
      }
    };

    const update = () => {
      raf = 0;
      const vh = window.innerHeight;
      const bg = bgRef.current;

      if (mqReduced.matches) {
        targets.forEach((t) => applyItem(t, 1));
        if (bg) bg.style.transform = "none";
        return;
      }

      if (mqMobile.matches) {
        targets.forEach((item) => {
          const anchor =
            item.el instanceof SVGElement ? item.el.ownerSVGElement ?? item.el : item.el;
          const top = anchor.getBoundingClientRect().top;
          applyItem(item, smoothstep(0.98 * vh, 0.7 * vh, top));
        });
        if (bg) bg.style.transform = "none";
        return;
      }

      const rect = section.getBoundingClientRect();
      const progress = clamp(-rect.top / Math.max(rect.height - vh, 1), 0, 1);
      targets.forEach((item) => applyItem(item, smoothstep(item.a, item.b, progress)));
      if (bg) {
        bg.style.transform = `scale(${1.14 - 0.14 * smoothstep(0, 0.66, progress)})`;
      }
    };

    const schedule = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    mqMobile.addEventListener("change", schedule);
    mqReduced.addEventListener("change", schedule);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      mqMobile.removeEventListener("change", schedule);
      mqReduced.removeEventListener("change", schedule);
    };
  }, []);

  const { eyebrow, title, accent, subtitle, stats, hotLeads, prefs, live } = CLIENT_INSIGHTS_DATA;
  const accentSet = new Set(accent.split(" "));
  const lines = title.split("\n").map((line) => line.split(" "));
  const totalWords = lines.flat().length;
  let wordCounter = 0;

  return (
    <section ref={sectionRef} id="insights" className="insights" aria-label="Buyer Insights">
      <div className="insights__pin">
        <div className="insights__stage">
          <div ref={bgRef} className="insights__bg" aria-hidden="true">
            <Image
              src="/images/convrse/insights-tower.jpg"
              alt=""
              fill
              sizes="100vw"
              className="object-cover object-bottom"
            />
          </div>

          <header className="insights__intro scene-text">
            <div className="insights__badge" data-r={rangeStr(R_INTRO)}>
              <InsightIcon name="chart" />
            </div>
            <span className="insights__eyebrow-main" data-r={rangeStr(R_INTRO)}>
              {eyebrow}
            </span>
            <h2 className="insights__title">
              {lines.map((words, lIdx) => (
                <span key={lIdx} className="insights__title-line">
                  {words.map((word) => {
                    const idx = wordCounter++;
                    return (
                      <span
                        key={`${lIdx}-${idx}`}
                        data-r={staggerRange(R_WORDS, idx, totalWords)}
                        data-kind="word"
                        className={`insights__word${accentSet.has(word) ? " type-accent" : ""}`}
                      >
                        {word}
                      </span>
                    );
                  })}
                </span>
              ))}
            </h2>
            <p className="insights__subtitle" data-r={rangeStr(R_SUB)}>
              {subtitle}
            </p>
          </header>

          <div className="insights__stats">
            {stats.map((st, idx) => {
              const r = staggerRange(R_STATS, idx, stats.length);
              return (
                <article key={st.label} className="insights__card insights__stat" data-r={r}>
                  <div className="insights__stat-head">
                    <span className="insights__icon">
                      <InsightIcon name={st.icon} />
                    </span>
                    <div>
                      <p className="insights__eyebrow">{st.label}</p>
                      <p
                        className="insights__value"
                        data-r={r}
                        data-kind="count"
                        data-to={st.value}
                      >
                        {st.formatted}
                      </p>
                      <p className="insights__trend">
                        <span>↑ {st.trend}</span> {st.note}
                      </p>
                    </div>
                  </div>
                  <Sparkline points={st.spark} id={`insights-spark-${idx}`} r={r} />
                </article>
              );
            })}
          </div>

          <article className="insights__card insights__leads" data-r={rangeStr(R_LEADS)}>
            <div className="insights__pref-head">
              <span className="insights__icon insights__icon--lg">
                <InsightIcon name="flame" />
              </span>
              <div>
                <h3 className="insights__label">{hotLeads.label}</h3>
                <p className="insights__leads-value">
                  <strong data-r={rangeStr(R_LEADS)} data-kind="count" data-to={hotLeads.value}>
                    {hotLeads.value}
                  </strong>{" "}
                  {hotLeads.unit}
                </p>
                <p className="insights__note">{hotLeads.note}</p>
              </div>
            </div>
            <p className="insights__caption">{hotLeads.caption}</p>
            <div className="insights__avatars">
              {Array.from({ length: hotLeads.avatars }, (_, i) => (
                <span key={i} className="insights__avatar">
                  <InsightIcon name="person" />
                </span>
              ))}
              <span className="insights__avatar-more">+{hotLeads.extra}</span>
            </div>
          </article>

          <div className="insights__prefs">
            {prefs.map((pref, idx) => {
              const r = staggerRange(R_PREFS, idx, prefs.length);
              return (
                <article key={pref.label} className="insights__card insights__pref" data-r={r}>
                  <div className="insights__pref-head">
                    <span className="insights__icon insights__icon--lg">
                      <InsightIcon name={pref.icon} />
                    </span>
                    <div>
                      <h3 className="insights__label">{pref.label}</h3>
                      <p className="insights__headline">{pref.headline}</p>
                      <p className="insights__note">{pref.note}</p>
                    </div>
                  </div>
                  <p className="insights__caption">
                    {pref.captionStrong && <strong>{pref.captionStrong}</strong>} {pref.caption}
                  </p>
                  <ProgressBar
                    percent={pref.percent}
                    tone={pref.tone}
                    label={pref.label}
                    r={r}
                  />
                </article>
              );
            })}
          </div>

          <p className="insights__live scene-text" data-r={rangeStr(R_LIVE)}>
            <span className="insights__live-dot" aria-hidden="true" />
            {live}
          </p>
        </div>
      </div>
    </section>
  );
}
