"use client";

import { Fragment, useEffect, useRef, useState, type ReactNode } from "react";

type Msg = { role: "user" | "assistant"; content: string };

const SUGGESTIONS = [
  "What's her strongest backend project?",
  "How did she build this site?",
  "How does she work with a team?",
  "Has she built anything real with AI agents?",
];

const GREETING: Msg = {
  role: "assistant",
  content: "Hi! I can answer questions about Vaishnavi's experience, projects and skills. What would you like to know?",
};

const STORE = "vb-chat";

/** Render [label](target) links and "- " bullet lines; everything else stays plain text. */
function Rich({ text, onNav }: { text: string; onNav: () => void }) {
  const lines = text.split(/\n+/).filter((l) => l.trim());
  const inline = (s: string) => {
    const out: ReactNode[] = [];
    const re = /\[([^\]]+)\]\(([^)\s]+)\)/g;
    let last = 0;
    let m: RegExpExecArray | null;
    while ((m = re.exec(s))) {
      if (m.index > last) out.push(s.slice(last, m.index).replace(/\*\*/g, ""));
      const href = m[2];
      const safe = /^(#[a-z-]+|mailto:|https:\/\/|\/[\w.-]+\.pdf$)/i.test(href);
      if (safe) {
        const ext = href.startsWith("https://") || href.endsWith(".pdf");
        out.push(
          <a key={m.index} href={href} onClick={href.startsWith("#") ? onNav : undefined}
             {...(ext ? { target: "_blank", rel: "noopener noreferrer" } : {})}>{m[1]}</a>,
        );
      } else out.push(m[1]);
      last = m.index + m[0].length;
    }
    if (last < s.length) out.push(s.slice(last).replace(/\*\*/g, ""));
    return out;
  };
  // Group consecutive "- " lines into a list.
  const blocks: ReactNode[] = [];
  let items: string[] = [];
  const flush = () => {
    if (items.length) blocks.push(<ul key={`u${blocks.length}`}>{items.map((b, i) => <li key={i}>{inline(b)}</li>)}</ul>);
    items = [];
  };
  for (const l of lines) {
    if (/^\s*[-•*]\s+/.test(l)) items.push(l.replace(/^\s*[-•*]\s+/, ""));
    else { flush(); blocks.push(<p key={`p${blocks.length}`}>{inline(l)}</p>); }
  }
  flush();
  return <>{blocks}</>;
}

export function ChatAssistant() {
  const [open, setOpen] = useState(false);
  const [msgs, setMsgs] = useState<Msg[]>([GREETING]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [remaining, setRemaining] = useState<number | null>(null);
  const [blocked, setBlocked] = useState(false);
  const list = useRef<HTMLDivElement>(null);
  const field = useRef<HTMLTextAreaElement>(null);
  const launcher = useRef<HTMLButtonElement>(null);

  // Keep the conversation for this browser tab session.
  useEffect(() => {
    try {
      const saved = sessionStorage.getItem(STORE);
      if (saved) {
        const s = JSON.parse(saved);
        if (Array.isArray(s.msgs) && s.msgs.length) setMsgs(s.msgs);
        if (typeof s.remaining === "number") setRemaining(s.remaining);
      }
    } catch {}
  }, []);
  useEffect(() => {
    try { sessionStorage.setItem(STORE, JSON.stringify({ msgs: msgs.slice(-20), remaining })); } catch {}
  }, [msgs, remaining]);

  useEffect(() => {
    list.current?.scrollTo({ top: list.current.scrollHeight, behavior: "smooth" });
  }, [msgs, busy, open]);

  useEffect(() => {
    if (!open) return;
    const t = window.setTimeout(() => field.current?.focus({ preventScroll: true }), 220);
    const key = (e: KeyboardEvent) => { if (e.key === "Escape") close(); };
    document.addEventListener("keydown", key);
    return () => { clearTimeout(t); document.removeEventListener("keydown", key); };
  }, [open]);

  const close = () => { setOpen(false); launcher.current?.focus({ preventScroll: true }); };

  async function send(text: string) {
    const q = text.trim().slice(0, 500);
    if (!q || busy || blocked) return;
    const next = [...msgs, { role: "user" as const, content: q }];
    setMsgs(next);
    setInput("");
    setBusy(true);
    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: next.filter((m) => m !== GREETING) }),
      });
      const data = await res.json().catch(() => ({}));
      if (typeof data.remaining === "number") setRemaining(data.remaining);
      if (res.status === 429 && data.remaining === 0) setBlocked(true);
      setMsgs((m) => [...m, { role: "assistant", content: data.reply || data.error || "Something went wrong. Please try again." }]);
    } catch {
      setMsgs((m) => [...m, { role: "assistant", content: "I couldn't reach the server. Check your connection and try again." }]);
    } finally {
      setBusy(false);
    }
  }

  const fresh = msgs.length === 1;

  return (
    <>
      <button
        ref={launcher}
        type="button"
        className={`chat-launcher ${open ? "is-open" : ""}`}
        aria-expanded={open}
        aria-controls="chat-panel"
        onClick={() => (open ? close() : setOpen(true))}
      >
        <span className="chat-launcher-dot" aria-hidden="true" />
        <span>{open ? "Close" : "Ask about me"}</span>
      </button>

      <section
        id="chat-panel"
        className={`chat-panel ${open ? "open" : ""}`}
        role="dialog"
        aria-label="Ask about Vaishnavi"
        aria-hidden={!open}
        data-lenis-prevent
      >
        <header className="chat-head">
          <div>
            <strong>Ask about Vaishnavi</strong>
            <small>AI assistant · answers from this site</small>
          </div>
          <button type="button" className="chat-x" onClick={close} aria-label="Close assistant">×</button>
        </header>

        <div ref={list} className="chat-list" aria-live="polite">
          {msgs.map((m, i) => (
            <div key={i} className={`chat-msg ${m.role}`}>
              {m.role === "assistant" ? <Rich text={m.content} onNav={close} /> : <p>{m.content}</p>}
            </div>
          ))}
          {busy && <div className="chat-msg assistant typing" aria-label="Typing"><i /><i /><i /></div>}
          {fresh && (
            <div className="chat-suggest">
              {SUGGESTIONS.map((s) => (
                <button key={s} type="button" onClick={() => send(s)}>{s}</button>
              ))}
            </div>
          )}
        </div>

        <form className="chat-form" onSubmit={(e) => { e.preventDefault(); send(input); }}>
          <textarea
            ref={field}
            rows={1}
            value={input}
            maxLength={500}
            placeholder={blocked ? "Daily limit reached" : "Ask a question…"}
            disabled={blocked}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(input); } }}
            aria-label="Your question"
          />
          <button type="submit" disabled={busy || blocked || !input.trim()} aria-label="Send">
            <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M4 12h14M12 5l7 7-7 7" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
          </button>
        </form>
        <p className="chat-foot">
          {remaining !== null ? <Fragment>{remaining} questions left today · </Fragment> : null}
          AI can make mistakes. Check the <a href="/Vaishnavi_Bhairishetty_Resume.pdf" target="_blank" rel="noopener noreferrer">resume</a>.
        </p>
      </section>
    </>
  );
}
