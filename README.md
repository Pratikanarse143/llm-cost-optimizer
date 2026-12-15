# TokenAudit by Meterline

**TokenAudit** is a free LLM API cost optimizer built for engineering leads, staff engineers, and technical founders paying $1k–$50k+/month across model providers. Visitors describe their workload in plain English (or enter volumes manually), review inferred assumptions, and instantly receive a non-double-counting waterfall breakdown showing savings from model switches, prompt caching, batch pricing, smart routing, and Meterline committed capacity.

**Live Deployed URL:** https://ais-pre-acit2dtv2rt4odgak2if4j-1039775856073.asia-east1.run.app

## Screenshots & Demo Video

- **Demo Video:** `[Add 2-minute Loom/YouTube walkthrough link before submitting]`
- **Screenshot 1 — Plain-English Intake & Sample Presets:** `[docs/screenshots/01-intake.png]`
- **Screenshot 2 — Editable Review Table with Inferred Markers:** `[docs/screenshots/02-review.png]`
- **Screenshot 3 — Waterfall Cost Results & Top-3 Comparison:** `[docs/screenshots/03-results.png]`
- **Screenshot 4 — Public Shareable Report (`/r/:id`) & Dynamic OG Card:** `[docs/screenshots/04-public-report.png]`

## Quick Start

### 1. Environment Variables

Copy `.env.example` to `.env` and configure:

- `GEMINI_API_KEY`: Server-side key for Gemini plain-English intake (`/api/intake`). Never exposed to the browser.
- `APP_URL`: Public origin URL used for shareable `/r/:id` links and Open Graph `og:image` tags.
- `SQL_HOST`, `SQL_USER`, `SQL_PASSWORD`, `SQL_DB_NAME`: Cloud SQL PostgreSQL connection parameters (plus `SQL_ADMIN_USER` / `SQL_ADMIN_PASSWORD` for Drizzle schema pushes).
- `RESEND_API_KEY`, `RESEND_FROM_EMAIL`: Optional transactional email credentials for delivering report links via Resend.

### 2. Install & Run Locally

```bash
npm install
npm run dev
```

The Express + Vite server listens on `http://localhost:3000`.

### 3. Run Tests & Type-Check

```bash
npm run lint
npm test
```

### 4. Build & Deploy

```bash
npm run build
npm start
```

## Decisions (5 Key Trade-Offs)

1. **PostgreSQL (Cloud SQL + Drizzle ORM) over Firestore/JSON storage:**
   Separating public PII-free `reports` from private `leads` and the persistent `llm_usage_ledger` in PostgreSQL guarantees strong relational integrity and prevents accidental PII leakage on public `/r/:id` routes, at the cost of requiring a Node.js backend (`server.ts`) rather than pure static hosting.
2. **Strict sequential waterfall over parallel lever percentages:**
   Applying `Model Switch -> Prompt Caching -> Batch Pricing -> Smart Routing -> Meterline Capacity` sequentially guarantees that `sum(levers) === currentSpend - finalSpend`. Parallel percentage multiplication would overstate savings—especially by claiming cache savings on an expensive model we just told the team to replace.
3. **LLM strictly quarantined to `/api/intake` with a mandatory review step:**
   Using Gemini (`gemini-4-hydrogen`) only for unstructured-to-JSON parsing keeps 100% of pricing math deterministic, fast, and auditable. Forcing users to review `· Inferred` fields before calculation builds engineering trust and makes AI failures harmless because the manual editor works identically offline.
4. **Dynamic SVG Open Graph cards (`/api/og/:id.svg`) with server-injected `<meta>` tags:**
   Rendering crisp SVG cards on-demand in Node avoids heavy headless-Chromium or native Canvas binary dependencies in Cloud Run containers while delivering custom savings figures per shared report URL.
5. **Conservative persistent daily spend cap ($4.50/day) + per-IP rate limiting:**
   Reserving `$0.01` per `/api/intake` request in PostgreSQL before calling Gemini guarantees a hard ceiling well below the `$5.00/day` limit even under burst traffic or server restarts, trading occasional 429 fallbacks to the manual form for guaranteed cost safety.
