# System Architecture — TokenAudit by Meterline

## System Diagram

```mermaid
flowchart TD
    Visitor[Visitor Browser / React SPA] -->|1. Plain-English Text| IntakeAPI[POST /api/intake]
    IntakeAPI -->|Check IP Rate Limit + $4.50/day DB Ledger| Ledger[(PostgreSQL: llm_usage_ledger)]
    IntakeAPI -->|gemini-4-hydrogen JSON Schema| Gemini[Gemini Interactions API]
    Gemini -->|Strict Zod Validation + Alias Normalization| IntakeAPI
    IntakeAPI -->|Extracted Workloads + Inferred Markers| Visitor

    Visitor -->|2. Review & Edit in localStorage| CostEngine[Deterministic TypeScript Cost Engine]
    CostEngine -->|Sequential Waterfall Results| Visitor

    Visitor -->|3. Share Public Link| ReportsAPI[POST /api/reports]
    ReportsAPI -->|Recompute Deterministically, Strip PII| ReportsDB[(PostgreSQL: reports)]

    Visitor -->|4. Save & Email Lead| LeadsAPI[POST /api/leads]
    LeadsAPI -->|Store PII Privately| LeadsDB[(PostgreSQL: leads)]
    LeadsAPI -->|Optional Transactional Link| Resend[Resend Email API]

    Crawler[X / Slack / LinkedIn Bot] -->|GET /r/:id| ServerHTML[Express OG Tag Injector]
    ServerHTML -->|Fetch PII-Free Report| ReportsDB
    Crawler -->|GET /api/og/:id.svg| OGRenderer[Dynamic SVG OG Generator]
```

## Data Flow: Plain-English Input to Final Report

1. **Intake (`POST /api/intake`):** User enters free-form text (capped at 1,200 chars). Express enforces per-IP sliding-window rate limits (12 req / 15 min) and checks `llm_usage_ledger` in PostgreSQL to ensure daily spend stays below `$4.50`. `gemini-3.5-flash-lite` returns structured JSON constrained by `INTAKE_JSON_SCHEMA`. Zod validates bounds, normalizes legacy aliases (`gpt-4` -> `gpt-4o`), and tags `inferredFields`. If Gemini fails, times out (12s), or violates schema, the UI displays a clear banner and transitions smoothly to the manual editor.
2. **Review & Persist (`localStorage`):** Before any cost appears, the user reviews and edits every workload line. Any field edited by the user clears its `· Inferred` marker. State persists in `localStorage` across page reloads.
3. **Deterministic Calculation (`src/lib/costEngine.ts`):** Runs purely in TypeScript (no AI) using verified 2026 rates across 6 providers (19 models) in sequential waterfall order:
   - `S0`: Baseline monthly cost
   - `S1`: Model downgrade within task-specific quality tiers
   - `S2`: Prompt caching on the *recommended* model (accounting for minimum token threshold and TTL refresh misses)
   - `S3`: 24h Batch API discount on remaining post-cache spend (respecting non-stacking rules such as Groq)
   - `S4`: Smart routing of task-calibrated easy share to the smallest safe tier
   - `S5`: Meterline flat 20% committed capacity discount on `S4`
4. **Report Sharing & Lead Capture:**
   - `POST /api/reports` re-runs `calculateAuditSummary()` server-side (never trusting client totals) and persists a PII-free snapshot in `reports`, returning `/r/:id`.
   - `POST /api/leads` stores email, optional company, role, spend band, and intent (`save_report`, `book_call`, `price_alerts`) in `leads`, dispatches the report link via Resend if `RESEND_API_KEY` is configured, and returns the `/r/:id` URL.
   - `GET /r/:id` injects dynamic `og:title`, `og:description`, and `og:image` (`/api/og/:id.svg`) directly into the HTML response for rich link previews.

## Stack Justification

- **React 19 + TypeScript + Vite:** Zero-bloat SPA with instant client-side recalculation as users tweak token counts or quality tiers, shared TypeScript types across client/server/tests, and clean Tailwind v4 styling.
- **Express (`server.ts`) + `tsx`:** Single-port deployment (`3000`) serving Vite dev middleware in development, static `dist/` in production, secure server-side Gemini calls, rate-limiting, and SSR-style OG meta injection on `/r/:id`.
- **Cloud SQL (PostgreSQL) + Drizzle ORM:** Strict separation between public PII-free `reports` and private `leads`, atomic daily spend tracking, and type-safe SQL queries.
- **Firebase Auth (optional):** Frictionless Google sign-in via `signInWithPopup` for returning users who want a cross-device list of saved audits without blocking anonymous visitors.

## Bounding LLM Cost & Latency

- **Input Cap:** `MAX_INTAKE_CHARS = 1200` rejects oversized prompts at the HTTP boundary.
- **Model & Thinking Budget:** Uses `gemini-4-hydrogen` with `thinking_level: "low"` and `store: false` for sub-2s structured JSON extraction at minimal token cost.
- **Hard Timeout:** `Promise.race` aborts upstream wait at `12,000ms` and triggers graceful manual-form fallback.
- **Persistent Daily Budget Cap:** `llm_usage_ledger` reserves `$0.01` per call against a `$4.50/day` hard ceiling (strictly under the `$5/day` safety threshold).
- **Per-IP Rate Limiter:** Sliding window limits `/api/intake` to 12 calls per 15 minutes per IP.

## Scaling to 10,000 Reports / Day

1. **Redis-backed Rate Limiting & Intake Caching:** Replace in-memory `SlidingWindowRateLimiter` with Redis atomic sliding windows (`INCR` + `EXPIRE`), and hash normalized plain-English strings in Redis to cache identical example/template parses without hitting Gemini.
2. **Static PNG OG Caching on CDN:** Render `/api/og/:id.png` once via `@resvg/resvg-js` or Satori on report creation, upload to object storage (GCS/S3) behind Cloudflare CDN (`Cache-Control: immutable`), and serve directly without touching PostgreSQL on crawler spikes.
3. **Async Email Queue:** Move Resend email dispatch off the request thread into a lightweight queue (BullMQ / Cloud Tasks) with automatic retries and bounce webhooks.
4. **Connection Pooling:** Add PgBouncer in front of Cloud SQL PostgreSQL to multiplex bursts across stateless container replicas.
