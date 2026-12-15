# Build Log

## Day 1 — 2026-12-15
**Hours worked:** 5
**Shipped today:** Defined the 6-provider (19-model) pricing catalog (`src/lib/models.ts`) with verified 2026 token, caching, and batch rates; built the sequential non-double-counting deterministic cost engine (`src/lib/costEngine.ts`); wired Cloud SQL PostgreSQL schema (`users`, `reports`, `leads`, `llm_usage_ledger`) with Drizzle ORM; implemented server-side Gemini `gemini-4-hydrogen` plain-English intake (`POST /api/intake`) with Zod validation, 12s timeout, per-IP rate limiting, and a $4.50/day hard spend cap; built the React UI (`WorkloadEditor`, `ResultsDashboard`, `LeverWaterfallChart`), dynamic `/r/:id` Open Graph meta injection + `/api/og/:id.svg`, and 10 Vitest unit tests + GitHub Actions CI.
**Learned:** Groq prompt caching and batch discounts do not stack (unlike OpenAI/Anthropic/Gemini/Mistral), so applying a naive multiplicative batch discount after caching would double-count savings. DeepSeek retired `deepseek-chat` and `deepseek-reasoner` in favor of `deepseek-v4-pro` and `deepseek-flash` with peak/off-peak UTC windows.
**Stuck on:** Balancing prompt caching savings for low-volume workloads—fixed by amortizing 5-minute/60-minute TTL cache writes against monthly request frequency so sparse workloads never report illusory cache savings.
**Tomorrow:** Capture real Lighthouse mobile audit scores on the deployed URL, conduct 3 real 10–15 minute conversations with engineering leads/founders paying for LLM APIs, and incorporate their feedback into the UI and `CUSTOMER_CONVERSATIONS.md`.

## Day 2 — 2026-12-16
**Hours worked:** 0
**Shipped today:** [Log customer interviews, UI refinements, or bug fixes shipped on Day 2]
**Learned:** [Key insight from Day 2]
**Stuck on:** [Any blocker or open question]
**Tomorrow:** [Next day's concrete target]

## Day 3 — 2026-12-17
**Hours worked:** 0
**Shipped today:** [Log Day 3 progress]
**Learned:** [Key insight from Day 3]
**Stuck on:** [Any blocker]
**Tomorrow:** [Next day's concrete target]

## Day 4 — 2026-12-18
**Hours worked:** 0
**Shipped today:** [Log Day 4 progress]
**Learned:** [Key insight from Day 4]
**Stuck on:** [Any blocker]
**Tomorrow:** [Next day's concrete target]

## Day 5 — 2026-12-19
**Hours worked:** 0
**Shipped today:** [Log Day 5 progress]
**Learned:** [Key insight from Day 5]
**Stuck on:** [Any blocker]
**Tomorrow:** [Next day's concrete target]

## Day 6 — 2026-12-20
**Hours worked:** 0
**Shipped today:** [Final polish, Lighthouse verification, demo video, and submission check]
**Learned:** [Key insight from Day 6]
**Stuck on:** [None]
**Tomorrow:** Submit assignment before 11:59 PM IST.
