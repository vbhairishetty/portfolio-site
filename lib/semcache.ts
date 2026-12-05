// Semantic cache for the portfolio assistant.
//
// Visitors ask the same handful of questions in slightly different words
// ("strongest backend project?" vs "best backend work?"). Instead of calling the
// model every time, we reuse an earlier answer when a new question means the same thing.
//
// How it works:
//   1. Exact match: the question is normalized (lowercase, no punctuation) and looked up directly.
//   2. Meaning match: if an embedding model is available, the question is embedded and compared
//      with earlier questions by cosine similarity. Close enough = reuse that answer.
//
// Only a visitor's first question is cached; follow-ups depend on the conversation, so they always
// go to the model. The cache resets itself whenever the system prompt or model changes.
//
// Storage: Upstash Redis when UPSTASH_REDIS_REST_URL/TOKEN are set (shared across all servers),
// otherwise memory (per server instance, still useful while an instance is warm).
import { createHash } from "crypto";

const BASE_URL = (process.env.AI_BASE_URL || "https://api.groq.com/openai/v1").replace(/\/$/, "");
const API_KEY = process.env.AI_API_KEY || process.env.GROQ_API_KEY || "";

// Groq has no embeddings endpoint, so meaning-matching is on by default only for Gemini.
// Set AI_EMBED_MODEL to override, or to "off" to keep exact matching only.
const EMBED_MODEL =
  process.env.AI_EMBED_MODEL ?? (BASE_URL.includes("generativelanguage.googleapis.com") ? "gemini-embedding-001" : "");
const EMBED_ON = !!EMBED_MODEL && EMBED_MODEL !== "off";

const THRESHOLD = Number(process.env.SEMANTIC_CACHE_THRESHOLD || 0.92); // cosine similarity, 0–1
const TTL_SECONDS = 60 * 60 * 24 * 7; // answers expire after a week
const MAX_ENTRIES = 150; // most recent questions kept for meaning-matching
const DISABLED = process.env.SEMANTIC_CACHE === "off";

const REDIS_URL = process.env.UPSTASH_REDIS_REST_URL;
const REDIS_TOKEN = process.env.UPSTASH_REDIS_REST_TOKEN;
const USE_REDIS = !!(REDIS_URL && REDIS_TOKEN);

type Entry = { q: string; v: number[]; a: string; t: number };

// ---------- helpers ----------
function normalize(text: string) {
  return text
    .toLowerCase()
    .replace(/[’']/g, "")
    .replace(/[^a-z0-9\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function sha(text: string) {
  return createHash("sha256").update(text).digest("hex").slice(0, 16);
}

function cosine(a: number[], b: number[]) {
  if (a.length !== b.length || !a.length) return 0;
  let dot = 0, na = 0, nb = 0;
  for (let i = 0; i < a.length; i++) { dot += a[i] * b[i]; na += a[i] * a[i]; nb += b[i] * b[i]; }
  return na && nb ? dot / Math.sqrt(na * nb) : 0;
}

async function redis<T = unknown>(command: (string | number)[]): Promise<T | null> {
  try {
    const res = await fetch(REDIS_URL!, {
      method: "POST",
      headers: { Authorization: `Bearer ${REDIS_TOKEN}`, "Content-Type": "application/json" },
      body: JSON.stringify(command),
      cache: "no-store",
    });
    if (!res.ok) return null;
    return ((await res.json()) as { result: T }).result ?? null;
  } catch {
    return null; // the cache must never break the chat
  }
}

async function embed(text: string): Promise<number[] | null> {
  if (!EMBED_ON || !API_KEY) return null;
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), 5000);
  try {
    const res = await fetch(`${BASE_URL}/embeddings`, {
      method: "POST",
      headers: { Authorization: `Bearer ${API_KEY}`, "Content-Type": "application/json" },
      body: JSON.stringify({ model: EMBED_MODEL, input: text }),
      signal: ctrl.signal,
      cache: "no-store",
    });
    if (!res.ok) {
      console.warn("[semcache] embedding failed:", res.status);
      return null;
    }
    const data = await res.json();
    const v: number[] | undefined = data?.data?.[0]?.embedding;
    // Round to keep stored vectors small.
    return Array.isArray(v) ? v.map((x) => Math.round(x * 1e4) / 1e4) : null;
  } catch {
    return null;
  } finally {
    clearTimeout(t);
  }
}

// ---------- in-memory store (also a short-lived copy of the Redis index) ----------
const mem = { exact: new Map<string, { a: string; t: number }>(), index: [] as Entry[], version: "", loadedAt: 0 };

// The index belongs to one cache version; a new prompt or model starts it over.
function useVersion(version: string) {
  if (mem.version !== version) { mem.version = version; mem.index = []; mem.loadedAt = 0; }
}

function fresh(t: number) {
  return Date.now() - t < TTL_SECONDS * 1000;
}

// ---------- public API ----------
export type Cache = { version: string };

/** Build a cache scope. Changing the prompt or model automatically starts a fresh cache. */
export function cacheFor(systemPrompt: string, model: string): Cache {
  return { version: sha(`${model}\n${systemPrompt}`) };
}

export async function lookup(cache: Cache, question: string): Promise<{ answer: string; how: "exact" | "semantic"; vector?: number[] } | null> {
  if (DISABLED) return null;
  const norm = normalize(question);
  if (!norm) return null;
  const exactKey = `sc:${cache.version}:x:${sha(norm)}`;

  // 1. exact
  const m = mem.exact.get(exactKey);
  if (m && fresh(m.t)) return { answer: m.a, how: "exact" };
  if (USE_REDIS) {
    const hit = await redis<string>(["GET", exactKey]);
    if (hit) { mem.exact.set(exactKey, { a: hit, t: Date.now() }); return { answer: hit, how: "exact" }; }
  }

  // 2. meaning
  const vector = await embed(norm);
  if (!vector) return null;
  useVersion(cache.version);
  const index = await loadIndex(cache);
  let best: Entry | null = null, bestScore = 0;
  for (const e of index) {
    if (!fresh(e.t)) continue;
    const s = cosine(vector, e.v);
    if (s > bestScore) { bestScore = s; best = e; }
  }
  if (best && bestScore >= THRESHOLD) return { answer: best.a, how: "semantic", vector };
  return { answer: "", how: "semantic", vector }; // miss, but hand back the vector so store() can reuse it
}

export async function store(cache: Cache, question: string, answer: string, vector?: number[]) {
  if (DISABLED || !answer) return;
  const norm = normalize(question);
  if (!norm) return;
  const exactKey = `sc:${cache.version}:x:${sha(norm)}`;
  const now = Date.now();

  mem.exact.set(exactKey, { a: answer, t: now });
  if (mem.exact.size > 500) mem.exact.delete(mem.exact.keys().next().value as string);
  if (USE_REDIS) await redis(["SET", exactKey, answer, "EX", TTL_SECONDS]);

  const v = vector ?? (await embed(norm));
  if (!v) return;
  const entry: Entry = { q: norm, v, a: answer, t: now };
  useVersion(cache.version);
  mem.index.unshift(entry);
  mem.index.length = Math.min(mem.index.length, MAX_ENTRIES);
  if (USE_REDIS) {
    const listKey = `sc:${cache.version}:idx`;
    await redis(["LPUSH", listKey, JSON.stringify(entry)]);
    await redis(["LTRIM", listKey, 0, MAX_ENTRIES - 1]);
    await redis(["EXPIRE", listKey, TTL_SECONDS]);
  }
}

async function loadIndex(cache: Cache): Promise<Entry[]> {
  if (!USE_REDIS) return mem.index;
  // Refresh the shared index at most once a minute per server instance.
  if (Date.now() - mem.loadedAt < 60_000) return mem.index;
  const raw = await redis<string[]>(["LRANGE", `sc:${cache.version}:idx`, 0, MAX_ENTRIES - 1]);
  if (raw) {
    mem.index = raw.flatMap((s) => { try { return [JSON.parse(s) as Entry]; } catch { return []; } });
    mem.loadedAt = Date.now();
  }
  return mem.index;
}
