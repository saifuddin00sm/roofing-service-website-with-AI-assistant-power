# Northpeak Roofing

A full-featured website for a (fictional) Denver-metro roofing contractor, with an AI customer support assistant ("Ridge") powered by Groq.

Built with Next.js (App Router), React and TypeScript. There's no CSS framework; all styles are in `app/globals.css`.

## Quick start

```bash
npm install
cp .env.example .env.local   # already created for you; add your key
npm run dev                  # http://localhost:3000
```

Put your Groq API key in `.env.local`:

```env
GROQ_API_KEY=your_groq_api_key_here
GROQ_MODEL=openai/gpt-oss-120b      # optional
```

Get a key at <https://console.groq.com/keys>. Until the key is set, the chat widget shows a clear "not configured" message instead of failing silently. The key is only used server-side in `app/api/chat/route.ts` and is never sent to the browser.

If the configured model is retired or not enabled for your key, the server finds an available `gpt-oss` model, uses it, and logs a warning telling you to update `GROQ_MODEL`. To see which models your key can use, check <https://console.groq.com/docs/models>.

Optional: `GROQ_API_URL` overrides the endpoint. It defaults to Groq's OpenAI-compatible chat completions URL and is useful for proxies or local mocks.

## Features

### AI customer support (Ridge)
- Streaming replies from Groq, proxied through `/api/chat` and converted from SSE to a plain text stream
- System prompt generated from the same data the page renders (`lib/company.ts`), so the assistant quotes the real services, prices, warranties, service area and FAQ
- **Page-aware:** if the visitor used the cost estimator or ZIP checker, the assistant knows the result
- **Action buttons:** the model can emit `[[book]]`, `[[estimate]]`, `[[call]]`, `[[emergency]]` or `[[financing]]`, which become buttons that open the booking form, scroll to the estimator, or dial the office
- Suggested starter questions, typing indicator, stop-generating, retry on error, thumbs up/down feedback, and a "new conversation" reset
- Conversation saved in localStorage, safe markdown rendering (bold, lists, tap-to-call phone numbers, no HTML injection), and a one-time teaser prompt per session
- "Ask Ridge" entry points throughout the page (services, estimator, claims, FAQ no-results) that open the chat with a question pre-sent
- Server-side guards: per-IP rate limiting, message count and length caps, role validation, and friendly error mapping for 401 and 429 responses

### Site
- **Roof visualizer** (hero): switch between 6 materials and their colors on an SVG house, with live lifespan, hail rating and price
- **Cost estimator:** home size, stories, pitch, material, tear-off layers, roof complexity and gutters produce a price range with a line-item breakdown
- **Materials comparison:** sortable table with a Class 4 hail filter and a "Preview" button that loads the material into the visualizer
- **Before/after slider** for each project, with category filters (keyboard accessible)
- **Booking flow:** 4-step modal (service → property → schedule → contact) with validation, live ZIP coverage check, date and arrival-window picker, photo attachments with previews, a saved draft, an emergency notice, a honeypot, and an `.ics` "Add to calendar" download on confirmation
- **Storm claim checklist** with saved progress, and a **financing calculator** that pre-fills from the visitor's estimate
- Reviews carousel with rating distribution, ZIP service-area checker, searchable FAQ, dismissible storm alert banner, scroll-spy navigation, toasts, and a mobile call/book bar
- SEO: metadata, `RoofingContractor` and `FAQPage` JSON-LD, robots.txt
- Accessibility: skip link, ARIA tabs with arrow-key navigation, native `<dialog>`, labelled controls, visible focus, `prefers-reduced-motion` support

## Project structure

```
app/
  api/chat/route.ts     Groq streaming proxy (validation, rate limiting)
  api/leads/route.ts    Booking submissions → data/leads.json
  layout.tsx            Fonts, metadata, JSON-LD
  page.tsx              Page composition
  globals.css           Design tokens and all styles
components/             One file per section, plus ChatWidget, BookingModal, RoofScene
lib/
  company.ts            Business data: services, materials, projects, FAQ, service area
  assistant.ts          System prompt builder and chat action definitions
  estimate.ts           Roof cost and financing math
  rate-limit.ts         In-memory sliding-window limiter
```

## Going to production

- **Leads** are appended to `data/leads.json`. Serverless hosts (Vercel and others) have read-only filesystems, so swap this for a database, CRM or email provider in `app/api/leads/route.ts`.
- **Photos** are previewed in the browser, but only their filenames are submitted. Add object storage (S3, R2, Vercel Blob) to upload them.
- **Rate limiting** is in-memory per server process. Use Redis or your platform's limiter when running multiple instances.
- Company details, phone numbers, prices and reviews are placeholder content. Edit them in `lib/company.ts`.
