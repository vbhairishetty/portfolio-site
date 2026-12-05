// Per-visitor limits for the AI assistant.
//
// If UPSTASH_REDIS_REST_URL and UPSTASH_REDIS_REST_TOKEN are set (free Upstash database,
// one click from the Vercel Marketplace), counts are shared across every server instance,
// so the limits are exact. Without them, counts are kept in server memory: still effective,
// but Vercel may run a few copies of the server, each with its own count.
import "server-only";

export const LIMITS = {
  perMinute: 6, // messages one visitor can send per minute
  perDay: 25, // messages one visitor can send per day
  siteDay: 150, // messages for the whole site per day (keeps you inside the free API quota)
};

type Result = { ok: boolean; remaining: number; reason?: "minute" | "day" | "site" };

const url = process.env.UPSTASH_REDIS_REST_URL;
const token = process.env.UPSTASH_REDIS_REST_TOKEN;

const mem = new Map<string, { n: number; exp: number }>();
function memIncr(key: string, ttlSec: number) {
  const now = Date.now();
  const cur = mem.get(key);
  if (!cur || cur.exp < now) {
    mem.set(key, { n: 1, exp: now + ttlSec * 1000 });
    if (mem.size > 5000) for (const [k, v] of mem) if (v.exp < now) mem.delete(k);
    return 1;
  }
  cur.n += 1;
  return cur.n;
}

async function redisIncr(keys: [string, number][]) {
  // One round trip: INCR + EXPIRE (only set on first use) for each key.
  const cmds = keys.flatMap(([k, ttl]) => [["INCR", k], ["EXPIRE", k, String(ttl), "NX"]]);
  const res = await fetch(`${url}/pipeline`, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
    body: JSON.stringify(cmds),
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`Upstash ${res.status}`);
  const out = (await res.json()) as { result: number }[];
  return keys.map((_, i) => Number(out[i * 2].result));
}

export async function checkLimit(visitor: string): Promise<Result> {
  const day = new Date().toISOString().slice(0, 10);
  const minute = Math.floor(Date.now() / 60000);
  const keys: [string, number][] = [
    [`chat:m:${visitor}:${minute}`, 70],
    [`chat:d:${visitor}:${day}`, 90000],
    [`chat:site:${day}`, 90000],
  ];
  let counts: number[];
  if (url && token) {
    try { counts = await redisIncr(keys); } catch { counts = keys.map(([k, t]) => memIncr(k, t)); }
  } else {
    counts = keys.map(([k, t]) => memIncr(k, t));
  }
  const [m, d, s] = counts;
  const remaining = Math.max(0, LIMITS.perDay - d);
  if (s > LIMITS.siteDay) return { ok: false, remaining, reason: "site" };
  if (d > LIMITS.perDay) return { ok: false, remaining: 0, reason: "day" };
  if (m > LIMITS.perMinute) return { ok: false, remaining, reason: "minute" };
  return { ok: true, remaining };
}
