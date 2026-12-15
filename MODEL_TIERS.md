# Model Quality Tiers by Task Type

TokenAudit maps each of the 19 supported models into four capability tiers per task (`frontier`, `strong`, `capable`, `unsuitable`).

User quality requirements map cleanly to minimum acceptable capability:
- **Must stay frontier (`frontier`)**: Allows `frontier` models only.
- **Good enough is fine (`good_enough`)**: Allows `frontier` and `strong` models.
- **Cheapest that works (`cheapest`)**: Allows `frontier`, `strong`, and `capable` models (never `unsuitable`).

## Tier Placements & Benchmark Sources

### 1. Chat & Customer Support (`chat`)
- **Frontier:** `gpt-5`, `claude-opus-5.5`, `claude-sonnet-5.5`, `gemini-2.5-pro`, `deepseek-v4-pro` (Top Arena Elo & multi-turn instruction adherence — https://lmarena.ai/leaderboard, https://artificialanalysis.ai/)
- **Strong:** `gpt-4o`, `gpt-5-mini`, `gemini-2.5-flash`, `mistral-large-3`, `deepseek-flash`, `llama-3.3-70b-versatile`, `gpt-oss-120b`
- **Capable:** `gpt-5-nano`, `claude-haiku-5.5`, `gemini-2.5-flash-lite`, `mistral-small-4`, `ministral-8b`, `deepseek-flash-offpeak`, `llama-3.1-8b-instant`

### 2. Classification & Structured Extraction (`classification`)
- **Frontier:** `gpt-5`, `gpt-4o`, `gpt-5-mini`, `claude-opus-5.5`, `claude-sonnet-5.5`, `gemini-2.5-pro`, `gemini-2.5-flash`, `mistral-large-3`, `deepseek-v4-pro`, `deepseek-flash`, `gpt-oss-120b` (Structured JSON / IFEval parity across mid-tier and flagship models — https://artificialanalysis.ai/evaluations/ifeval)
- **Strong:** `claude-haiku-5.5`, `gemini-2.5-flash-lite`, `mistral-small-4`, `deepseek-flash-offpeak`, `llama-3.3-70b-versatile`
- **Capable:** `gpt-5-nano`, `ministral-8b`, `llama-3.1-8b-instant`

### 3. Summarisation (`summarisation`)
- **Frontier:** `gpt-5`, `gpt-4o`, `gpt-5-mini`, `claude-opus-5.5`, `claude-sonnet-5.5`, `gemini-2.5-pro`, `gemini-2.5-flash`, `mistral-large-3`, `deepseek-v4-pro`
- **Strong:** `claude-haiku-5.5`, `mistral-small-4`, `deepseek-flash`, `deepseek-flash-offpeak`, `llama-3.3-70b-versatile`, `gpt-oss-120b`
- **Capable:** `gpt-5-nano`, `gemini-2.5-flash-lite`, `ministral-8b`, `llama-3.1-8b-instant`

### 4. Code Generation (`code`)
- **Frontier:** `gpt-5`, `claude-opus-5.5`, `claude-sonnet-5.5`, `gemini-2.5-pro`, `deepseek-v4-pro` (Verified on SWE-bench Verified & LiveCodeBench — https://www.swebench.com/, https://livecodebench.github.io/)
- **Strong:** `gpt-4o`, `gpt-5-mini`, `gemini-2.5-flash`, `mistral-large-3`, `deepseek-flash`, `gpt-oss-120b`
- **Capable:** `claude-haiku-5.5`, `gemini-2.5-flash-lite`, `mistral-small-4`, `deepseek-flash-offpeak`, `llama-3.3-70b-versatile`
- **Unsuitable:** `gpt-5-nano`, `ministral-8b`, `llama-3.1-8b-instant`

### 5. RAG / Document Q&A (`rag`)
- **Frontier:** `gpt-5`, `claude-opus-5.5`, `claude-sonnet-5.5`, `gemini-2.5-pro`, `gemini-2.5-flash` (Long-context needle/grounding accuracy — https://ai.google.dev/gemini-api/docs/models, https://docs.anthropic.com/)
- **Strong:** `gpt-4o`, `gpt-5-mini`, `mistral-large-3`, `deepseek-v4-pro`, `deepseek-flash`, `llama-3.3-70b-versatile`, `gpt-oss-120b`
- **Capable:** `gpt-5-nano`, `claude-haiku-5.5`, `gemini-2.5-flash-lite`, `mistral-small-4`, `deepseek-flash-offpeak`
- **Unsuitable:** `ministral-8b`, `llama-3.1-8b-instant`

### 6. Agentic / Multi-step Tool Use (`agentic`)
- **Frontier:** `gpt-5`, `claude-opus-5.5`, `gemini-2.5-pro`, `deepseek-v4-pro` (Multi-turn tool reliability & BFCL benchmarks — https://gorilla.cs.berkeley.edu/leaderboard.html)
- **Strong:** `gpt-4o`, `claude-sonnet-5.5`, `gemini-2.5-flash`, `mistral-large-3`
- **Capable:** `gpt-5-mini`, `deepseek-flash`, `llama-3.3-70b-versatile`, `gpt-oss-120b`
- **Unsuitable:** `gpt-5-nano`, `claude-haiku-5.5`, `gemini-2.5-flash-lite`, `mistral-small-4`, `ministral-8b`, `deepseek-flash-offpeak`, `llama-3.1-8b-instant`

## Where Engineering Judgment Was Applied

1. **Blocking 8B/Nano models from `agentic` and `code` even under `"cheapest"`:** Raw price sorting alone would recommend `$0.05/1M` 8B models for multi-step agents, causing tool-call loop failures in production. Marking them `unsuitable` guarantees `"cheapest that works"` still means *works*.
2. **Promoting mid-tier models to `frontier` on `classification` and `summarisation`:** Benchmarks show `gemini-2.5-flash`, `gpt-5-mini`, and `deepseek-flash` match flagship accuracy on bounded extraction tasks, allowing teams with `"must stay frontier"` policies to still capture downgrade savings where frontier models add zero measurable lift.
3. **Treating `gpt-4o` as `strong` rather than `frontier` on `chat` / `code`:** Legacy GPT-4o costs 2x `gpt-5` input while trailing newer models, so marking it `strong` avoids recommending a downgrade *into* an overpriced legacy endpoint.
