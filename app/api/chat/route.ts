// Server route for the portfolio assistant. The API key stays on the server.
// Works with any OpenAI-compatible API. Defaults to Groq's free tier.
import { NextResponse } from "next/server";
import { systemPrompt } from "@/lib/assistant";
import { checkLimit, LIMITS } from "@/lib/ratelimit";
import { cacheFor, lookup, store } from "@/lib/semcache";

export const runtime = "nodejs";

const BASE_URL = process.env.AI_BASE_URL || "https://api.groq.com/openai/v1";
const API_KEY = process.env.AI_API_KEY || process.env.GROQ_API_KEY || "";
const MODEL = process.env.AI_MODEL || "openai/gpt-oss-120b";
// Used automatically if the main model is busy, rate-limited or unavailable.
const FALLBACK_MODEL = process.env.AI_FALLBACK_MODEL || "llama-3.1-8b-instant";

const MAX_INPUT = 500; // characters per visitor message
const MAX_TURNS = 8; // past messages sent along for context

type Msg = { role: "user" | "assistant"; content: string };

function visitorId(req: Request) {
  const h = req.headers;
  return (h.get("x-real-ip") || h.get("x-forwarded-for")?.split(",")[0] || "local").trim();
}

function sameSite(req: Request) {
  const origin = req.headers.get("origin");
  if (!origin) return true;
  try { return new URL(origin).host === req.headers.get("host"); } catch { return false; }
}

async function complete(model: string, messages: { role: string; content: string }[]) {
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), 20000);
  try {
    const res = await fetch(`${BASE_URL.replace(/\/$/, "")}/chat/completions`, {
      method: "POST",
      headers: { Authorization: `Bearer ${API_KEY}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        model, messages, temperature: 0.3, max_tokens: 700,
        // gpt-oss models think before answering; keep that short so replies stay fast.
        ...(model.includes("gpt-oss") ? { reasoning_effort: "low" } : {}),
      }),
      signal: ctrl.signal,
      cache: "no-store",
    });
    if (!res.ok) throw new Error(`${res.status} ${(await res.text()).slice(0, 200)}`);
    const data = await res.json();
    const text: string = data?.choices?.[0]?.message?.content?.trim() || "";
    if (!text) throw new Error("empty reply");
    return text;
  } finally {
    clearTimeout(t);
  }
}

export async function POST(req: Request) {
  if (!sameSite(req)) return NextResponse.json({ error: "Not allowed." }, { status: 403 });
  if (!API_KEY) return NextResponse.json({ error: "The assistant isn't set up yet." }, { status: 503 });

  let body: { messages?: Msg[] };
  try { body = await req.json(); } catch { return NextResponse.json({ error: "Bad request." }, { status: 400 }); }

  const history = (Array.isArray(body.messages) ? body.messages : [])
    .filter((m) => (m?.role === "user" || m?.role === "assistant") && typeof m.content === "string")
    .slice(-MAX_TURNS)
    .map((m) => ({ role: m.role, content: m.content.slice(0, m.role === "user" ? MAX_INPUT : 1500) }));
  const last = history[history.length - 1];
  if (!last || last.role !== "user" || !last.content.trim()) {
    return NextResponse.json({ error: "Ask me something about Vaishnavi." }, { status: 400 });
  }

  const limit = await checkLimit(visitorId(req));
  if (!limit.ok) {
    const msg =
      limit.reason === "minute" ? "You're sending messages quickly. Give it a minute and try again."
      : limit.reason === "day" ? `You've reached today's limit of ${LIMITS.perDay} questions. For anything else, email Vaishnavi directly.`
      : "The assistant is resting for today. Please email Vaishnavi directly.";
    return NextResponse.json({ error: msg, remaining: limit.remaining }, { status: 429 });
  }

  // Semantic cache: only for a visitor's first question, since follow-ups depend on the conversation.
  const cache = cacheFor(systemPrompt, MODEL);
  const cacheable = history.length === 1;
  const cached = cacheable ? await lookup(cache, last.content) : null;
  if (cached?.answer) {
    return NextResponse.json({ reply: cached.answer, remaining: limit.remaining, cached: cached.how });
  }

  const messages = [{ role: "system", content: systemPrompt }, ...history];
  try {
    let reply: string;
    try { reply = await complete(MODEL, messages); }
    catch (e) {
      if (!FALLBACK_MODEL || FALLBACK_MODEL === MODEL) throw e;
      console.warn("[assistant] main model failed, using fallback:", String(e).slice(0, 160));
      reply = await complete(FALLBACK_MODEL, messages);
    }
    if (cacheable) await store(cache, last.content, reply, cached?.vector);
    return NextResponse.json({ reply, remaining: limit.remaining });
  } catch (e) {
    console.error("[assistant]", String(e).slice(0, 300));
    return NextResponse.json({ error: "I couldn't answer just now. Please try again in a moment." }, { status: 502 });
  }
}
