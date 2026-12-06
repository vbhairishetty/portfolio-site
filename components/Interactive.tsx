"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import Icon from "./Icon";
import { docTop, flash, goTo, lockScroll, onFrame } from "./Motion";
import { slug } from "@/lib/slug";
import type { Job, Project, Category, Strength } from "@/lib/data";

/* ---------- Intro splash ---------- */
export function Intro({ text }: { text: string }) {
  const [phase, setPhase] = useState<"show" | "hide" | "gone">("show");
  useEffect(() => {
    let seen = false;
    try { seen = !!sessionStorage.getItem("introSeen"); } catch {}
    if (seen) return setPhase("gone");
    const a = setTimeout(() => setPhase("hide"), 1500);
    const b = setTimeout(() => {
      setPhase("gone");
      try { sessionStorage.setItem("introSeen", "1"); } catch {}
    }, 2300);
    return () => { clearTimeout(a); clearTimeout(b); };
  }, []);
  if (phase === "gone") return null;
  return (
    <div className={`intro ${phase === "hide" ? "out" : ""}`} aria-hidden="true">
      <span>{text}</span>
    </div>
  );
}

/* ---------- Scroll reveal for anything with [data-reveal] ---------- */
export function Reveal() {
  useEffect(() => {
    const els = document.querySelectorAll("[data-reveal]");
    const io = new IntersectionObserver(
      (es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }),
      { threshold: 0.12, rootMargin: "0px 0px -8% 0px" }
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);
  return null;
}

/* ---------- Floating section nav with a sliding highlight ---------- */
const NAV = ["About", "Work", "Projects", "Skills", "Contact"];
export function PillNav() {
  const [active, setActive] = useState("");
  const [visible, setVisible] = useState(false);
  const nav = useRef<HTMLElement>(null);
  const pill = useRef<HTMLSpanElement>(null);
  const bar = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const ids = ["about", "work", "projects", "skills", "beyond", "contact"];
    let tops: number[] = [];
    let max = 1;
    // Section positions only change with layout, so measure them on resize instead of every scroll.
    const measure = () => {
      tops = ids.map((id) => { const el = document.getElementById(id); return el ? docTop(el) : Infinity; });
      max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(document.body);
    const off = onFrame((y, vh) => {
      setVisible(y > vh * 0.55);
      let cur = "";
      ids.forEach((id, i) => { if (tops[i] <= y + vh * 0.45) cur = id; });
      setActive(cur === "beyond" ? "skills" : cur);
      if (bar.current) bar.current.style.transform = `scaleX(${Math.min(1, y / max).toFixed(4)})`;
    });
    return () => { off(); ro.disconnect(); };
  }, []);
  useEffect(() => {
    const a = nav.current?.querySelector<HTMLAnchorElement>(`a[href="#${active}"]`);
    const p = pill.current;
    if (!p) return;
    if (!a) { p.style.opacity = "0"; return; }
    p.style.opacity = "1";
    p.style.width = `${a.offsetWidth}px`;
    p.style.transform = `translateX(${a.offsetLeft}px)`;
  }, [active, visible]);
  return (
    <nav ref={nav} className={`pill-nav ${visible ? "on" : ""}`} aria-label="Sections">
      <span ref={pill} className="pill-hl" aria-hidden="true" />
      {NAV.map((n) => (
        <a
          key={n} href={`#${n.toLowerCase()}`}
          className={active === n.toLowerCase() ? "active" : ""}
          aria-current={active === n.toLowerCase() ? "true" : undefined}
        >{n}</a>
      ))}
      <span className="pill-progress" aria-hidden="true"><span ref={bar} /></span>
    </nav>
  );
}

/* ---------- Avatar: grayscale, color on hover ---------- */
export function Avatar({ mono, color, alt, initials }: { mono: string; color?: string; alt: string; initials: string }) {
  // Falls back to the initials tile if the photo is missing or fails to load.
  const [failed, setFailed] = useState(false);
  const ref = useRef<HTMLImageElement>(null);
  useEffect(() => {
    // The image may have errored before React hydrated; catch that case too.
    const img = ref.current;
    if (img && img.complete && img.naturalWidth === 0) setFailed(true);
  }, []);
  return (
    <div className={`hero-avatar ${mono && !failed ? "has-photo" : ""}`}>
      {mono && !failed ? (
        <>
          <img ref={ref} className="avatar-mono" src={mono} alt={alt} decoding="async" onError={() => setFailed(true)} />
          <img className="avatar-color" src={color || mono} alt="" aria-hidden="true" decoding="async" />
        </>
      ) : (
        <span>{initials}</span>
      )}
    </div>
  );
}

/* ---------- Why work with me slider ---------- */
export function WhySlider({ items, interval = 3200 }: { items: Strength[]; interval?: number }) {
  const track = useRef<HTMLDivElement>(null);
  const box = useRef<HTMLDivElement>(null);
  const [page, setPage] = useState(0);
  const [pages, setPages] = useState(1);
  const [paused, setPaused] = useState(false);
  const [inView, setInView] = useState(false);
  const [tick, setTick] = useState(0); // restarts the progress bar after manual moves

  const step = () => (track.current!.firstElementChild as HTMLElement).offsetWidth + 20;

  useEffect(() => {
    const el = track.current!;
    const update = () => {
      const per = Math.max(1, Math.round(el.clientWidth / (el.firstElementChild as HTMLElement).offsetWidth));
      setPages(Math.max(1, items.length - per + 1));
      setPage(Math.round(el.scrollLeft / step()));
    };
    update();
    el.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { threshold: 0.4 });
    if (box.current) io.observe(box.current);
    return () => { el.removeEventListener("scroll", update); window.removeEventListener("resize", update); io.disconnect(); };
  }, [items.length]);

  const goTo = (i: number) => {
    const n = (i + pages) % pages;
    track.current!.scrollTo({ left: n * step(), behavior: "smooth" });
    setPage(n);
  };
  const manual = (i: number) => { goTo(i); setTick((t) => t + 1); };

  // Auto-advance; pauses on hover, keyboard focus, or when off screen. Loops back to the start.
  const reduced = typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const running = inView && !paused && pages > 1 && !reduced;
  useEffect(() => {
    if (!running) return;
    const t = setTimeout(() => goTo(page + 1), interval);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [running, page, tick, pages, interval]);

  return (
    <div
      className="why" ref={box}
      onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)} onBlur={() => setPaused(false)}
    >
      <div className="why-head">
        <h3 className="display-sm">WHY WORK WITH ME?</h3>
        <div className="arrows">
          <button aria-label="Previous" onClick={() => manual(page - 1)}><Icon name="arrowLeft" size={16} /></button>
          <button aria-label="Next" onClick={() => manual(page + 1)}><Icon name="arrowLeft" size={16} className="flip" /></button>
        </div>
      </div>
      <div
        className="why-track" ref={track}
        onPointerDown={(e) => {
          if (e.pointerType !== "mouse") return;
          const el = track.current!; const x0 = e.clientX; const s0 = el.scrollLeft;
          el.classList.add("dragging");
          const mv = (ev: PointerEvent) => { el.scrollLeft = s0 - (ev.clientX - x0); };
          const upf = () => {
            window.removeEventListener("pointermove", mv); window.removeEventListener("pointerup", upf);
            el.classList.remove("dragging"); manual(Math.round(el.scrollLeft / step()));
          };
          window.addEventListener("pointermove", mv); window.addEventListener("pointerup", upf);
        }}
      >
        {items.map((s, i) => (
          <article className={`why-card ${i >= page && i < page + (items.length - pages + 1) ? "vis" : ""}`} key={s.title} style={{ ["--why-accent" as string]: s.accent }}>
            <span className="hex"><Icon name={s.icon} size={22} /></span>
            <div>
              <h4>{s.title}</h4>
              <p>{s.text}</p>
            </div>
          </article>
        ))}
      </div>
      <div className="dots" role="tablist" aria-label="Slides">
        {Array.from({ length: pages }).map((_, i) => (
          <button
            key={i} role="tab" aria-selected={i === page} aria-label={`Show slide ${i + 1}`}
            className={i === page ? "on" : ""} onClick={() => manual(i)}
          >
            {i === page && <i key={`${page}-${tick}`} style={{ animationDuration: `${interval}ms`, animationPlayState: running ? "running" : "paused" }} />}
          </button>
        ))}
      </div>
    </div>
  );
}

/* ---------- Side drawer ---------- */
function Drawer({ open, onClose, children, label }: { open: boolean; onClose: () => void; children: ReactNode; label: string }) {
  const panel = useRef<HTMLElement>(null);
  useEffect(() => {
    if (!open) return;
    const back = document.activeElement as HTMLElement | null;
    const key = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", key);
    lockScroll(true);
    document.documentElement.classList.add("is-drawer-open");
    panel.current?.scrollTo(0, 0);
    // Move focus into the drawer so keyboard users land inside it. The panel only becomes
    // focusable once its visibility transition flips, so retry for a few frames.
    let tries = 0, f = 0;
    const focusIn = () => {
      const btn = panel.current?.querySelector<HTMLElement>(".drawer-close");
      btn?.focus({ preventScroll: true });
      if (document.activeElement !== btn && tries++ < 30) f = requestAnimationFrame(focusIn);
    };
    f = requestAnimationFrame(focusIn);
    return () => {
      cancelAnimationFrame(f);
      document.removeEventListener("keydown", key); lockScroll(false); document.documentElement.classList.remove("is-drawer-open");
      back?.focus?.({ preventScroll: true });
    };
  }, [open, onClose]);
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  if (!mounted) return null;
  return createPortal(
    <div className={`drawer-wrap ${open ? "open" : ""}`} aria-hidden={!open}>
      <div className="drawer-scrim" onClick={onClose} />
      <aside ref={panel} className="drawer" data-lenis-prevent role="dialog" aria-modal="true" aria-label={label}>
        <button className="drawer-close" onClick={onClose} aria-label="Close"><Icon name="close" size={16} /></button>
        {open && children}
      </aside>
    </div>,
    document.body
  );
}

function Groups({ groups }: { groups: { title: string; items: string[] }[] }) {
  return (
    <>
      {groups.map((g) => (
        <div className="d-group" key={g.title}>
          <h4 className="mono">{g.title}</h4>
          <ul className="xp-list">{g.items.map((h) => <li key={h}>{h}</li>)}</ul>
        </div>
      ))}
    </>
  );
}

/* ---------- Experience: pinned while you scroll, steps through each role ---------- */
export function Experience({ jobs, children }: { jobs: Job[]; children?: ReactNode }) {
  const [idx, setIdx] = useState(0);
  const [open, setOpen] = useState(false);
  const track = useRef<HTMLDivElement>(null);
  const pinned = useRef(false);
  const j = jobs[idx];
  const total = j.groups.reduce((n, g) => n + g.items.length, 0);

  useEffect(() => {
    const mq = window.matchMedia("(min-width: 721px) and (min-height: 600px)");
    let last = "";
    return onFrame((_y, vh) => {
      pinned.current = mq.matches;
      const el = track.current;
      if (!el || !mq.matches) return;
      const r = el.getBoundingClientRect();
      if (r.bottom < -vh || r.top > vh * 2) return; // off screen: nothing to do
      const p = Math.min(0.999, Math.max(0, -r.top / Math.max(1, r.height - vh)));
      const v = p.toFixed(4);
      if (v !== last) { last = v; el.style.setProperty("--xp", v); }
      const next = Math.floor(p * jobs.length);
      setIdx((cur) => (cur === next ? cur : next));
    });
  }, [jobs.length]);

  const pick = (i: number, highlight = false) => {
    const el = track.current;
    if (!el) return;
    const card = () => el.querySelector(".xp");
    if (pinned.current) {
      const span = el.offsetHeight - window.innerHeight;
      goTo(docTop(el) + span * ((i + 0.5) / jobs.length), highlight ? () => flash(card()) : undefined);
    } else {
      setIdx(i);
      goTo(docTop(el) - 80, highlight ? () => flash(card()) : undefined);
    }
  };

  // Links like #job-mindlr-ai (e.g. from the chat) open that role.
  useEffect(() => {
    const on = (e: Event) => {
      const i = jobs.findIndex((j) => slug(j.company) === (e as CustomEvent<string>).detail);
      if (i >= 0) pick(i, true);
    };
    window.addEventListener("portfolio:job", on);
    return () => window.removeEventListener("portfolio:job", on);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [jobs]);

  return (
    <div className="xp-track" ref={track} style={{ ["--n" as string]: jobs.length }}>
      <div className="xp-sticky">
        {children}
        <div className="xp" data-reveal>
          <span className="xp-spark" aria-hidden="true" />
          <span className="xp-spark-glow" aria-hidden="true" />
          <div className="xp-tabs" role="tablist">
            {jobs.map((job, i) => (
              <button key={job.company} role="tab" aria-selected={i === idx} className={i === idx ? "on" : ""} onClick={() => pick(i)}>
                <b>{job.company}</b>
                <small>{job.kind} · {job.range}</small>
              </button>
            ))}
            <div className="xp-progress" aria-hidden="true"><i /></div>
          </div>
          <div className="xp-body" key={j.company}>
            <div className="xp-top">
              <div className="logo-tile">{j.short}</div>
              <div className="xp-title">
                <h3>{j.company}</h3>
                <p>{j.role}</p>
              </div>
              <div className="xp-date mono">{j.dates}</div>
            </div>
            <p className="xp-summary">{j.summary}</p>
            <ul className="xp-list">{j.highlights.map((h, i) => <li key={h} style={{ animationDelay: `${120 + i * 90}ms` }}>{h}</li>)}</ul>
            <div className="xp-foot">
              <ul className="mono-tags chips-in">
                {j.stack.slice(0, 6).map((s, i) => <li key={s} style={{ animationDelay: `${380 + i * 60}ms` }}>{s}</li>)}
                {j.stack.length > 6 && <li className="more" style={{ animationDelay: `${380 + 6 * 60}ms` }}>+{j.stack.length - 6} more</li>}
              </ul>
              <button className="ghost-btn" onClick={() => setOpen(true)}>
                See all {total} highlights <Icon name="arrow" size={14} />
              </button>
            </div>
          </div>
        </div>
      </div>
      <Drawer open={open} onClose={() => setOpen(false)} label={`${j.company} highlights`}>
        <div className="d-head">
          <div className="logo-tile">{j.short}</div>
          <div>
            <h3>{j.company}</h3>
            <p>{j.role} · {j.kind}</p>
            <p className="d-sub">{j.dates.toUpperCase()}</p>
          </div>
        </div>
        <p className="d-lead">{j.summary}</p>
        <Groups groups={j.groups} />
        <div className="d-group">
          <h4 className="mono">Stack</h4>
          <ul className="mono-tags">{j.stack.map((s) => <li key={s}>{s}</li>)}</ul>
        </div>
      </Drawer>
    </div>
  );
}

/* ---------- Projects grid with filters + drawer ---------- */
export function Projects({ projects, categories }: { projects: Project[]; categories: Category[] }) {
  const [filter, setFilter] = useState<"All" | Category>("All");
  const [sel, setSel] = useState<Project | null>(null);
  const [seen, setSeen] = useState(false);
  const gridWrap = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setSeen(true); io.disconnect(); } }, { threshold: 0.15 });
    if (gridWrap.current) io.observe(gridWrap.current);
    return () => io.disconnect();
  }, []);
  const shown = projects.filter((p) => filter === "All" || p.categories.includes(filter));

  // Links like #project-cairn (e.g. from the chat) scroll to that card and highlight it.
  const pending = useRef<string | null>(null);
  const [tick, setTick] = useState(0);
  useEffect(() => {
    const on = (e: Event) => {
      const id = (e as CustomEvent<string>).detail;
      if (!projects.some((p) => slug(p.title) === id)) return;
      pending.current = id;
      setSeen(true);
      setFilter("All"); // make sure the card is not filtered out
      setTick((t) => t + 1);
    };
    window.addEventListener("portfolio:project", on);
    return () => window.removeEventListener("portfolio:project", on);
  }, [projects]);
  useEffect(() => {
    const id = pending.current;
    if (!id) return;
    pending.current = null;
    requestAnimationFrame(() => {
      const el = document.getElementById(`project-${id}`);
      if (!el) return;
      goTo(docTop(el) - window.innerHeight * 0.25, () => flash(el));
    });
  }, [tick, filter]);
  const count = (c: Category) => projects.filter((p) => p.categories.includes(c)).length;
  return (
    <>
      <div className="filters" role="group" aria-label="Filter projects">
        <button className={filter === "All" ? "on" : ""} onClick={() => setFilter("All")}>All <i>{projects.length}</i></button>
        {categories.map((c) => (
          <button key={c} className={filter === c ? "on" : ""} onClick={() => setFilter(c)}>{c} <i>{count(c)}</i></button>
        ))}
      </div>
      <div ref={gridWrap}><div className={`proj-grid ${seen ? "in" : ""}`} key={filter}>
        {shown.map((p, i) => (
          <article key={p.title} id={`project-${slug(p.title)}`} className={`proj ${i === 0 ? "feature" : ""}`} style={{ animationDelay: `${i * 60}ms` }}>
            <button className="proj-hit" onClick={() => setSel(p)} aria-label={`Open ${p.title} details`} />
            <div className="proj-meta mono"><span>{p.kicker}</span>{p.year && <span>{p.year}</span>}</div>
            <h3>{p.title}</h3>
            <p>{p.text}</p>
            <div className="proj-foot">
              {p.badge ? <span className="badge mono">{p.badge}</span> : <ul className="mono-tags sm">{p.stack.slice(0, 2).map((s) => <li key={s}>{s}</li>)}</ul>}
              <span className="round-link" aria-hidden="true"><Icon name="arrow" size={15} /></span>
            </div>
          </article>
        ))}
      </div></div>
      <Drawer open={!!sel} onClose={() => setSel(null)} label={sel ? `${sel.title} details` : "Project"}>
        {sel && (
          <>
            <div className="d-head">
              <div className="logo-tile">{sel.short}</div>
              <div>
                <h3>{sel.title}</h3>
                <p>{sel.kicker}{sel.year ? ` · ${sel.year}` : ""}{sel.badge ? ` · ${sel.badge.toUpperCase()}` : ""}</p>
              </div>
            </div>
            <p className="d-lead">{sel.text}</p>
            {sel.flow && (
              <div className="flow" aria-label={`How ${sel.title} works`}>
                {sel.flow.map((s, i) => (
                  <div key={s} className={`node ${s.endsWith("?") ? "decision" : ""}`}>
                    <span className="mono">{String(i + 1).padStart(2, "0")}</span>{s}
                  </div>
                ))}
              </div>
            )}
            <Groups groups={sel.details} />
            <div className="d-group">
              <h4 className="mono">Stack</h4>
              <ul className="mono-tags">{sel.stack.map((s) => <li key={s}>{s}</li>)}</ul>
            </div>
            <div className="d-links">
              {sel.href && <a className="outline-btn" href={sel.href} target="_blank" rel="noopener noreferrer"><Icon name="github" size={16} /> Repository <Icon name="arrow" size={14} /></a>}
              {sel.live && <a className="outline-btn" href={sel.live} target="_blank" rel="noopener noreferrer">Live demo <Icon name="arrow" size={14} /></a>}
            </div>
          </>
        )}
      </Drawer>
    </>
  );
}

/* ---------- Beyond the screen ---------- */
type BeyondItem = { title: string; summary: string; icon: Parameters<typeof Icon>[0]["name"]; items: { meta: string; title: string; text: string }[] };
export function Beyond({ groups }: { groups: BeyondItem[] }) {
  const [open, setOpen] = useState(0);
  return (
    <div className="beyond" data-reveal>
      {groups.map((g, i) =>
        i === open ? (
          <div className="b-open" key={g.title}>
            <div className="b-head">
              <span className="ring"><Icon name={g.icon} /></span>
              <h3>{g.title}</h3>
              <span className="mono num">{String(i + 1).padStart(2, "0")}</span>
            </div>
            <p className="b-sum">{g.summary}</p>
            <div className="b-items">
              {g.items.map((it) => (
                <div key={it.title}>
                  <small className="mono">{it.meta}</small>
                  <b>{it.title}</b>
                  <span>{it.text}</span>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <button className="b-closed" key={g.title} onClick={() => setOpen(i)} aria-label={`Open ${g.title}`}>
            <span className="ring"><Icon name={g.icon} /></span>
            <span className="mono num">{String(i + 1).padStart(2, "0")}</span>
            <span className="vert">{g.title}</span>
          </button>
        )
      )}
    </div>
  );
}

/* ---------- Copy email ---------- */
export function CopyEmail({ email }: { email: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      className="outline-btn"
      onClick={async () => {
        try { await navigator.clipboard.writeText(email); setCopied(true); setTimeout(() => setCopied(false), 1800); }
        catch { window.location.href = `mailto:${email}`; }
      }}
    >
      <Icon name="copy" size={16} /> {copied ? "Copied" : "Copy"}
    </button>
  );
}
