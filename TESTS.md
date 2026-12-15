# Automated Tests

Run the full test suite locally or in CI with:

```bash
npm test
```

## Test Inventory (10 Automated Tests)

### 1. `tests/costEngine.test.ts` (6 Tests — Deterministic Cost Engine)

1. **`computes exact baseline monthly spend from published per-1M token rates`**
   Verifies `computeRawMonthlyCost` on `gpt-4o` ($2.50 input / $10.00 output per 1M) for 100k requests × (1,000 input, 500 output) equals `$750.00`.
2. **`proves optimization levers never double-count and follow strict additive waterfall`**
   Verifies that on a high-volume `gpt-4o` chat workload, prompt caching savings are computed on the *recommended* model rather than `gpt-4o`, and asserts the exact invariant: `downgrade + caching + batch + routing + committed === currentMonthlyUsd - finalMonthlyUsd`.
3. **`enforces task capability gates and never recommends unsuitable models for agentic tasks`**
   Ensures `qualityRequirement: "cheapest"` on an `agentic` workload never selects 8B/nano models marked `'unsuitable'` for multi-step tool orchestration.
4. **`respects minimum cacheable token threshold (no savings below 1,024 prefix tokens on OpenAI)`**
   Confirms `computeCachingSavings` returns `$0` and explains the 1,024-token minimum when `avgInputTokens * repeatedPrefixPct < 1024`.
5. **`prevents Groq batch and prompt caching from stacking/double-counting`**
   Verifies `batchStacksWithCache: false` on Groq models prevents batch and caching discounts from compounding past published rates.
6. **`classifies >$1,000/mo savings as high_savings and <$50/mo as already_efficient`**
   Tests honest tier classification boundaries (`high_savings` vs `already_efficient`).

### 2. `tests/intakeValidation.test.ts` (4 Tests — LLM Output Validation)

7. **`accepts valid multi-workload structured JSON and preserves inferredFields`**
   Validates multi-line extraction output against `IntakeResponseSchema` and ensures inferred field markers pass through cleanly.
8. **`resolves legacy model aliases and marks modelId as inferred`**
   Verifies aliases like `claude-3.5-sonnet` map cleanly to `claude-sonnet-5.5` and tag `modelId` in `inferredFields`.
9. **`rejects malformed non-JSON LLM output so the UI falls back to the manual form`**
   Confirms broken/prose LLM responses return `{ ok: false }` cleanly without crashing.
10. **`rejects out-of-range numeric fields and invalid task enums against Zod schema`**
    Confirms negative request counts, `>100%` prefix shares, and unknown task types are rejected by Zod validation.
