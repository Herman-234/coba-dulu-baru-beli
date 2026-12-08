# Coba Dulu, Baru Beli — Virtual Fitting Room

> **Try before you buy.** Upload your photo, pick an outfit, and see it on you
> with AI — so online shoppers stop guessing and shops get fewer returns.

Built for **HackTheFashion Global '26** (Devpost), track **Try-On Commerce**.
Try-on is powered by the **Clothsy AI try-on API**.

## What it does

1. **Your photo** — upload a front-facing photo of yourself (adults only, 18+),
   or try instantly with a sample model (Maya / Arka, licensed stock photos).
2. **Consent first** — try-on stays disabled until you confirm you are 18+ and
   consent to your photo being processed. Photos of children are never allowed.
3. **Catalog** — 14 garments with real photos, English titles, prices in IDR
   (≈ USD), and a per-item size guide (chest / length / fit notes).
4. **Try-on in one tap** — runs the Clothsy AI try-on from the server
   (API key never reaches the browser). Results are always labeled
   **“Made with AI”** on screen, and a before/after slider compares the result.
5. **Save outfit** — save combinations to **My Outfits** (stored in your
   browser only).

## Tech

- **Next.js 14 (App Router) + React 18**, plain CSS, zero CSS framework.
- **Vercel** (free) for hosting. API route `/api/tryon` runs server-side so the
  Clothsy key stays secret.
- No database, no login, no tracking. Photos stay in the browser until try-on.

## Run locally

```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # production build
npm start
```

## Clothsy API integration — status: key pending

The API route (`app/api/tryon/route.js`) is written server-side and ready.
It currently returns `503 CLOTHSY_API_KEY_NOT_CONFIGURED` on purpose — it
never fakes a try-on result.

Once the hackathon API key arrives, set it on the server only:

```bash
# .env.local (never commit this file)
CLOTHSY_API_KEY=your_key_here
```

Then the route will call Clothsy (docs: https://clothsyai.fabricvton.com/docs/api/):

1. `POST /images` (person + garment photos, or public HTTPS URLs) → image ids
2. `POST /tryons { personImageId, garmentImageId, title, consent: true }`
3. Sync endpoint (up to ~55 s) or poll `GET /tryons/{id}` every 2–3 s
4. Return `resultUrl` + the Clothsy machine-readable “made with AI” label.

One try-on costs 1 Clothsy credit; failed try-ons are refunded automatically.
Budget: ~40 credits for development/testing, ~20 for the demo video, rest reserve.

## Screenshots

(Add after first deploy: catalog view, try-on flow, result + saved outfit.)

## License

MIT — see [LICENSE](LICENSE). Catalog photos: Unsplash License.
Sample models: licensed stock photos of adults.
