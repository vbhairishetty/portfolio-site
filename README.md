# Vaishnavi Bhairishetty, portfolio (Next.js + TypeScript)

All content lives in `lib/data.ts`. Edit that file to change text, projects, links and skills.

## Run locally
```bash
npm install
npm run dev        # http://localhost:3000
npm run build      # production build check
```

## Things to fill in
- **Photo:** add `public/avatar.png` and set `avatar: "/avatar.png"` in `lib/data.ts`. It shows in grayscale and turns to color on hover (optionally add a separate `avatarColor`). Until then the hero shows a "VB" tile.
- **Resume:** replace `public/Vaishnavi_Bhairishetty_Resume.pdf` when you update it.

## Deploy to Vercel
Push to GitHub, then on vercel.com choose **Add New → Project**, import the repo and click **Deploy**.
Fonts (Syne, Inter, DM Mono) are bundled through `@fontsource`. Tool logos come from Simple Icons (CC0).

## AI assistant ("Ask about me")

A chat button in the bottom-right corner answers visitors' questions using only the content in `lib/data.ts`,
so it stays accurate when you update the site.

**Setup (free):**
1. Create a free API key at [console.groq.com](https://console.groq.com) (no credit card).
2. In Vercel → your project → Settings → Environment Variables, add `AI_API_KEY` with that key.
3. Redeploy.

**Limits** (change them in `lib/ratelimit.ts`):
- 6 messages per minute and 25 per day for each visitor
- 150 messages per day for the whole site, to stay inside the free quota
- 500 characters per question; only the last 8 messages are sent as context

For exact limits across all of Vercel's servers, add a free Upstash Redis database from the Vercel Marketplace
and set `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN`. See `.env.example` for all options, including switching to Google Gemini.

Files: `components/ChatAssistant.tsx` (chat UI), `app/api/chat/route.ts` (server, keeps the key secret),
`lib/assistant.ts` (instructions + knowledge), `lib/ratelimit.ts` (limits).
