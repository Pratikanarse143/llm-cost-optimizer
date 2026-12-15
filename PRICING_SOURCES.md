# Pricing Sources

All per-1M token, prompt caching, and batch rates in `src/lib/models.ts` were verified on **2026-12-15** from official provider pricing documentation.

## OpenAI
- `gpt-5` (Flagship): input $1.25 / output $10.00 per 1M tokens — https://openai.com/api/pricing/ — checked 2026-12-15
- `gpt-4o` (Legacy Flagship): input $2.50 / output $10.00 per 1M tokens — https://openai.com/api/pricing/ — checked 2026-12-15
- `gpt-5-mini` (Mid-tier): input $0.25 / output $2.00 per 1M tokens — https://openai.com/api/pricing/ — checked 2026-12-15
- `gpt-5-nano` (Smallest): input $0.05 / output $0.40 per 1M tokens — https://openai.com/api/pricing/ — checked 2026-12-15
- Prompt caching: write $1.0x standard / read $0.125 (`gpt-5`), $1.25 (`gpt-4o`), $0.025 (`gpt-5-mini`), $0.005 (`gpt-5-nano`) per 1M tokens (min 1,024 tokens) — https://openai.com/api/pricing/ — checked 2026-12-15
- Batch API: 50% discount on input and output tokens (24h turnaround) — https://openai.com/api/pricing/ — checked 2026-12-15

## Anthropic
- `claude-opus-5.5` (Flagship): input $4.00 / output $20.00 per 1M tokens — https://www.anthropic.com/pricing — checked 2026-12-15
- `claude-sonnet-5.5` (Mid-tier): input $2.00 / output $10.00 per 1M tokens — https://www.anthropic.com/pricing — checked 2026-12-15
- `claude-haiku-5.5` (Smallest, <=100k context): input $0.10 / output $0.50 per 1M tokens — https://www.anthropic.com/pricing — checked 2026-12-15
- Prompt caching (5-min TTL, min 1,024 tokens):
  - `claude-opus-5.5`: write $5.00 (1.25x) / read $0.20 per 1M tokens — https://www.anthropic.com/pricing — checked 2026-12-15
  - `claude-sonnet-5.5`: write $2.50 (1.25x) / read $0.10 per 1M tokens — https://www.anthropic.com/pricing — checked 2026-12-15
  - `claude-haiku-5.5`: write $0.125 (1.25x) / read $0.01 per 1M tokens — https://www.anthropic.com/pricing — checked 2026-12-15
- Message Batches API: 50% discount on input and output tokens — https://www.anthropic.com/pricing — checked 2026-12-15

## Google (Gemini)
- `gemini-2.5-pro` (Flagship, <=200k): input $1.25 / output $10.00 per 1M tokens — https://ai.google.dev/gemini-api/docs/pricing — checked 2026-12-15
- `gemini-2.5-flash` (Mid-tier): input $0.30 / output $2.50 per 1M tokens — https://ai.google.dev/gemini-api/docs/pricing — checked 2026-12-15
- `gemini-2.5-flash-lite` (Smallest): input $0.10 / output $0.40 per 1M tokens — https://ai.google.dev/gemini-api/docs/pricing — checked 2026-12-15
- Context caching: 90% input read discount ($0.125 / $0.03 / $0.01 per 1M tokens, 60-min default TTL) — https://ai.google.dev/gemini-api/docs/pricing — checked 2026-12-15
- Batch API: 50% discount on input and output tokens — https://ai.google.dev/gemini-api/docs/pricing — checked 2026-12-15

## Mistral
- `mistral-large-3` (Flagship): input $0.50 / output $1.50 per 1M tokens — https://mistral.ai/pricing — checked 2026-12-15
- `mistral-small-4` (Mid-tier): input $0.15 / output $0.60 per 1M tokens — https://mistral.ai/pricing — checked 2026-12-15
- `ministral-8b` (Smallest): input $0.10 / output $0.10 per 1M tokens — https://mistral.ai/pricing — checked 2026-12-15
- Prompt caching: 90% input discount ($0.05 / $0.015 per 1M on Large/Small; N/A on Ministral 8B) — https://mistral.ai/pricing — checked 2026-12-15
- Batch API: 50% discount on input and output tokens — https://mistral.ai/pricing — checked 2026-12-15

## DeepSeek
- `deepseek-v4-pro` (Flagship, peak): input $1.32 / output $3.96 per 1M tokens — https://api-docs.deepseek.com/quick_start/pricing — checked 2026-12-15
- `deepseek-flash` (Mid-tier, peak): input $0.30 / output $1.20 per 1M tokens — https://api-docs.deepseek.com/quick_start/pricing — checked 2026-12-15
- `deepseek-flash-offpeak` (Smallest cost tier, off-peak UTC): input $0.15 / output $0.60 per 1M tokens — https://api-docs.deepseek.com/quick_start/pricing — checked 2026-12-15
- Prompt caching (automatic disk cache hit, no write surcharge): read $0.044 (`v4-pro`), $0.006 (`flash` peak), $0.003 (`flash` off-peak) per 1M tokens — https://api-docs.deepseek.com/quick_start/pricing — checked 2026-12-15
- Off-peak scheduling: 50% discount outside peak UTC windows (modeled as batch/async lever on peak models) — https://api-docs.deepseek.com/quick_start/pricing — checked 2026-12-15

## Groq (Hosted Open-Weight)
- `llama-3.3-70b-versatile` (Flagship open-weight): input $0.59 / output $0.79 per 1M tokens — https://groq.com/pricing — checked 2026-12-15
- `gpt-oss-120b` (Mid-tier open-weight reasoning): input $0.15 / output $0.60 per 1M tokens — https://groq.com/pricing — checked 2026-12-15
- `llama-3.1-8b-instant` (Smallest open-weight): input $0.05 / output $0.08 per 1M tokens — https://groq.com/pricing — checked 2026-12-15
- Prompt caching: 50% input discount on cached prefixes — https://groq.com/pricing — checked 2026-12-15
- Batch API: 50% discount on input and output tokens (does NOT stack with prompt caching) — https://groq.com/pricing — checked 2026-12-15
