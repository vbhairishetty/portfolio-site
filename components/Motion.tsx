"use client";

import Lenis from "lenis";
import { useEffect, useRef, useState } from "react";

declare global {
  interface Window { __lenis?: Lenis }
}

const reduced = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));

/* ------------------------------------------------------------------ */
/* One shared frame loop.                                              */
/* Lenis moves the page first, then every scroll effect reads layout   */
/* in the same frame, so nothing lags a frame behind the scroll.       */
/* Effects only run when the scroll position or layout actually        */
/* changed, so an idle page costs nothing.                             */
/* ------------------------------------------------------------------ */
type FrameFn = (y: number, vh: number) => void;
const subs = new Set<FrameFn>();
let loopId = 0;
let lastY = -1;
let lastVh = -1;
let dirty = true;

/** Ask every scroll effect to recompute on the next frame (layout changed). */
export function invalidate() { dirty = true; }

function loop(t: number) {
  window.__lenis?.raf(t);
  const y = window.scrollY;
  const vh = window.innerHeight;
  if (dirty || y !== lastY || vh !== lastVh) {
    lastY = y; lastVh = vh; dirty = false;
    subs.forEach((fn) => fn(y, vh));
  }
  loopId = requestAnimationFrame(loop);
}

/** Run `fn` once per frame whenever the page scrolled or resized. */
export function onFrame(fn: FrameFn) {
  subs.add(fn);
  dirty = true;
  if (!loopId) {
    loopId = requestAnimationFrame(loop);
    window.addEventListener("resize", invalidate, { passive: true });
  }
  return () => {
    subs.delete(fn);
    if (!subs.size && !window.__lenis) {
      cancelAnimationFrame(loopId); loopId = 0;
      window.removeEventListener("resize", invalidate);
    }
  };
}

/**
 * Where an element sits in the page when nothing is stuck.
 * Stacked (sticky) sections report their stuck position from getBoundingClientRect,
 * so for those we add up the heights of the sections before them.
 */
export function docTop(el: Element): number {
  const sec = el.closest<HTMLElement>("[data-stack]");
  if (!sec) return el.getBoundingClientRect().top + window.scrollY;
  const all = Array.from(document.querySelectorAll<HTMLElement>("[data-stack]"));
  let y = 0; // the stacked sections start at the top of the page
  for (const s of all) { if (s === sec) break; y += s.offsetHeight; }
  if (el === sec) return y;
  return y + (el.getBoundingClientRect().top - sec.getBoundingClientRect().top);
}

/**
 * Move the page to `y`. Short distances glide; long ones fade through a curtain so stacked
 * sections never pile up mid-flight. `onArrive` runs once the page has settled.
 */
export function goTo(y: number, onArrive?: () => void) {
  const lenis = window.__lenis;
  const target = Math.max(0, y);
  if (!lenis) {
    window.scrollTo({ top: target, behavior: reduced() ? "auto" : "smooth" });
    if (onArrive) window.setTimeout(onArrive, reduced() ? 0 : 700);
    return;
  }
  const far = Math.abs(target - window.scrollY) > window.innerHeight * 1.1;
  if (!far) {
    lenis.scrollTo(target, { duration: 1.1, easing: (x) => 1 - Math.pow(1 - x, 4), onComplete: () => onArrive?.() });
    return;
  }
  const root = document.documentElement;
  root.classList.add("curtain-in");
  window.setTimeout(() => {
    lenis.scrollTo(target, { immediate: true, force: true });
    window.requestAnimationFrame(() => {
      root.classList.remove("curtain-in");
      root.classList.add("curtain-out");
      window.setTimeout(() => root.classList.remove("curtain-out"), 600);
      window.setTimeout(() => onArrive?.(), 250);
    });
  }, 360);
}

/** Briefly highlight an element so the eye lands on it after a jump. */
export function flash(el: Element | null) {
  if (!el || reduced()) return;
  (el as HTMLElement).animate(
    [
      { boxShadow: "0 0 0 0 rgba(162, 185, 255, 0)", transform: "translateY(0)" },
      { boxShadow: "0 0 0 4px rgba(162, 185, 255, 0.85)", transform: "translateY(-4px)", offset: 0.25 },
      { boxShadow: "0 0 0 0 rgba(162, 185, 255, 0)", transform: "translateY(0)" },
    ],
    { duration: 1600, easing: "cubic-bezier(0.22, 1, 0.36, 1)" }
  );
}

/** Smooth, inertial scrolling for the whole page, and smooth anchor jumps. */
export function SmoothScroll() {
  useEffect(() => {
    if (reduced()) return;
    // Snappier than before: a low lerp makes the page feel like it is dragging behind the wheel.
    const lenis = new Lenis({ lerp: 0.1, wheelMultiplier: 1, touchMultiplier: 1, smoothWheel: true });
    window.__lenis = lenis;
    document.documentElement.classList.add("lenis-on");
    // Lenis is driven by the shared loop so scroll effects always see this frame's position.
    const off = onFrame(() => {});

    const onClick = (e: MouseEvent) => {
      const a = (e.target as Element).closest?.('a[href^="#"]') as HTMLAnchorElement | null;
      if (!a) return;
      const id = a.getAttribute("href")!;
      // Deep links to one role or one project are handled by those sections themselves.
      if (id.startsWith("#job-") || id.startsWith("#project-")) {
        e.preventDefault();
        const kind = id.startsWith("#job-") ? "job" : "project";
        window.dispatchEvent(new CustomEvent(`portfolio:${kind}`, { detail: id.slice(kind.length + 2) }));
        return;
      }
      const el = id === "#top" ? document.body : document.querySelector(id);
      if (!el) return;
      e.preventDefault();
      goTo(id === "#top" ? 0 : docTop(el));
    };
    document.addEventListener("click", onClick);
    return () => {
      document.removeEventListener("click", onClick);
      lenis.destroy();
      delete window.__lenis;
      off();
      document.documentElement.classList.remove("lenis-on");
    };
  }, []);
  return null;
}

/** Pause page scrolling while a drawer is open. */
export function lockScroll(lock: boolean) {
  const l = window.__lenis;
  if (l) lock ? l.stop() : l.start();
  document.body.style.overflow = lock ? "hidden" : "";
}

/** Set a CSS variable only when its value actually changed (avoids needless style recalcs). */
function setVar(el: HTMLElement, name: string, value: string) {
  const key = `__v${name}` as const;
  const rec = el as unknown as Record<string, string>;
  if (rec[key] === value) return;
  rec[key] = value;
  el.style.setProperty(name, value);
}
function setClass(el: HTMLElement, name: string, on: boolean) {
  if (el.classList.contains(name) !== on) el.classList.toggle(name, on);
}

/**
 * Writes scroll progress into CSS variables, so CSS can drive
 * Apple-style scroll-linked motion:
 *   [data-fx="enter"]  --p goes 0 → 1 as the element travels from the bottom of the screen to the top
 *   [data-fx="leave"]  --p goes 0 → 1 as the element scrolls out past the top
 *   [data-fx="hero"]   --p goes 0 → 1 over the first screen of scrolling (for the pinned hero)
 *
 * Every frame does all layout reads first, then all writes. The old version mixed them,
 * which forced the browser to re-layout the page several times per frame (the scroll stutter).
 */
export function ScrollFX() {
  useEffect(() => {
    if (reduced()) return;
    let els: HTMLElement[] = [];
    let stack: HTMLElement[] = [];
    let heights: number[] = [];
    let fxHeights: number[] = [];

    // Sizes only change on resize / content change, so measure them there instead of every frame.
    const measure = () => {
      const vh = window.innerHeight;
      heights = stack.map((s) => s.offsetHeight);
      fxHeights = els.map((e) => e.offsetHeight);
      // Each stacked section sticks once its bottom reaches the bottom of the screen.
      stack.forEach((s, i) => {
        const top = `${Math.min(0, vh - heights[i])}px`;
        if (s.style.top !== top) s.style.top = top;
      });
      invalidate();
    };
    const ro = new ResizeObserver(measure);
    const collect = () => {
      ro.disconnect();
      els = Array.from(document.querySelectorAll<HTMLElement>("[data-fx]"));
      stack = Array.from(document.querySelectorAll<HTMLElement>("[data-stack]"));
      stack.forEach((s) => ro.observe(s));
      measure();
    };
    collect();
    window.addEventListener("resize", measure, { passive: true });

    const off = onFrame((y, vh) => {
      // ---- reads ----
      const tops = stack.map((s) => s.getBoundingClientRect().top);
      const rects = els.map((e) => e.getBoundingClientRect());

      // ---- writes ----
      stack.forEach((s, i) => {
        const nextTop = tops[i + 1];
        const cover = nextTop === undefined ? 0 : clamp((vh - nextTop) / vh);
        setVar(s, "--cover", cover.toFixed(3));
        // Promote to its own GPU layer only while it is being covered.
        setClass(s, "is-covering", cover > 0 && cover < 1);
        // Fully covered sections stop painting (bokeh, glows, etc. keep running otherwise).
        const after = tops[i + 2];
        const hidden = (nextTop !== undefined && nextTop < -40 && nextTop + (heights[i + 1] ?? 0) >= vh) || (after !== undefined && after <= 0);
        setClass(s, "is-hidden", hidden);
      });
      els.forEach((el, i) => {
        const r = rects[i];
        if (r.bottom < -vh || r.top > vh * 2) return;
        const mode = el.dataset.fx;
        let p = 0;
        if (mode === "hero") p = clamp(y / Math.max(1, fxHeights[i]));
        else if (mode === "leave") p = clamp(-r.top / Math.max(1, r.height));
        else p = clamp((vh - r.top) / (vh * 0.85));
        setVar(el, "--p", p.toFixed(3));
      });
    });

    // Only re-collect when elements are added/removed, not on every text change.
    let t = 0;
    const mo = new MutationObserver(() => { clearTimeout(t); t = window.setTimeout(collect, 120); });
    mo.observe(document.body, { childList: true, subtree: true });
    return () => { off(); ro.disconnect(); mo.disconnect(); clearTimeout(t); window.removeEventListener("resize", measure); };
  }, []);
  return null;
}

/** Paragraph whose words light up one by one as it scrolls into view. */
export function WordReveal({ text, className }: { text: string; className?: string }) {
  const words = text.split(" ");
  return (
    <p className={`word-reveal ${className ?? ""}`} data-fx="enter" aria-label={text}>
      {words.map((w, i) => (
        <span key={i} aria-hidden="true" style={{ ["--t" as string]: (i / words.length).toFixed(3) }}>{w} </span>
      ))}
    </p>
  );
}

/** Number that counts up once when it scrolls into view. Keeps symbols and zero padding ("07", "40%"). */
export function CountUp({ value }: { value: string }) {
  const m = value.match(/^(\D*)(\d+)(.*)$/);
  const ref = useRef<HTMLSpanElement>(null);
  const [shown, setShown] = useState(value);
  useEffect(() => {
    if (!m || reduced()) return;
    const [, pre, num, post] = m;
    const target = parseInt(num, 10);
    const pad = num.length;
    setShown(`${pre}${"0".padStart(pad, "0")}${post}`);
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      const start = performance.now();
      const dur = 1400;
      const step = (t: number) => {
        const k = clamp((t - start) / dur);
        const eased = 1 - Math.pow(1 - k, 3);
        setShown(`${pre}${String(Math.round(target * eased)).padStart(pad, "0")}${post}`);
        if (k < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    }, { threshold: 0.6 });
    if (ref.current) io.observe(ref.current);
    return () => io.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value]);
  return <span ref={ref}>{shown}</span>;
}

/**
 * Types one or more paragraphs out when they scroll into view, with a blinking caret.
 * The full text sits invisibly underneath so the layout never jumps.
 */
export function TypeWriter({ lines, speed = 16 }: { lines: { text: string; className?: string }[]; speed?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const total = lines.reduce((n, l) => n + l.text.length, 0);
  const [count, setCount] = useState(0);
  const [started, setStarted] = useState(false);
  useEffect(() => {
    if (reduced()) { setCount(total); return; }
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setStarted(true); io.disconnect(); } }, { threshold: 0.5 });
    if (ref.current) io.observe(ref.current);
    return () => io.disconnect();
  }, [total]);
  useEffect(() => {
    if (!started || count >= total) return;
    const t = setTimeout(() => setCount((c) => Math.min(total, c + 2)), speed);
    return () => clearTimeout(t);
  }, [started, count, total, speed]);
  let used = 0;
  return (
    <div ref={ref}>
      {lines.map((l, i) => {
        const start = used;
        used += l.text.length;
        const shown = Math.max(0, Math.min(l.text.length, count - start));
        const active = count < total ? count >= start && count <= used : i === lines.length - 1;
        return (
          <p key={i} className={`typewriter ${l.className ?? ""}`} aria-label={l.text}>
            <span className="type-placeholder" aria-hidden="true">{l.text}</span>
            <span className="type-visible" aria-hidden="true">
              {l.text.slice(0, shown)}
              {active && <span className="type-caret" />}
            </span>
          </p>
        );
      })}
    </div>
  );
}
