# Landing Page Copy — TokenAudit by Meterline

## Hero Headline (8 words)
**Cut your LLM API bill without losing quality.**

## Subheadline (24 words)
Describe your workload or enter token volumes. See exact savings from model switches, caching, batching, routing, and Meterline capacity.

## Primary CTA Copy
**Extract Workload for Review** *(secondary: "Skip AI & use manual form")*

## Social Proof Block *(Mocked)*
> *Note: The three customer quotes below are mocked illustrative examples for launch preview.*

1. *"We were sending 400k monthly support classifications to GPT-4o out of launch inertia. Moving extraction to DeepSeek Flash batch cut that line by 91%."* — **Maya Lin, VP Engineering, Series A SaaS (Mocked)**
2. *"Prompt caching alone saved $1,420/month once we saw our 2,400-token system prompt was hitting full price on every chat turn."* — **Devon Patel, CTO, Fintech Support Copilot (Mocked)**
3. *"The audit honestly told us our Groq Llama 8B pipeline only had $18/month in extra savings—that transparency made us trust the math."* — **Hannah Kim, Staff ML Engineer, DevTools (Mocked)**

## FAQ (5 Questions)

1. **Is my data stored?**
   Your plain-English workload description is sent with `store: false` to our server-side parser and is not logged or used for training. Form drafts stay in your browser `localStorage` unless you explicitly save or share a report. Even when saved, email and company names are isolated in a private table and stripped from every public `/r/:id` link.
2. **How accurate is this?**
   All cost math is deterministic using published per-1M token list rates, cache write/read multipliers, and official batch discounts across all 6 providers. Caching savings account for TTL refresh rates, and model recommendations only select models rated capable for your chosen task and quality bar.
3. **Why do optimization levers apply in a specific order?**
   Applying model downgrade, prompt caching, batch pricing, smart routing, and Meterline committed capacity sequentially prevents double-counting. Caching savings are calculated on the cheaper recommended model rather than the old expensive model you are replacing.
4. **Does the tool still work if AI intake is unavailable or turned off?**
   Yes. AI only parses plain English into structured fields for you to review. Every cost calculation, waterfall chart, and model comparison runs in deterministic TypeScript code, and you can use the manual workload editor anytime.
5. **What is Meterline committed capacity?**
   Meterline aggregates committed-use LLM API capacity and runs an intelligent routing gateway, letting teams capture a flat 20% discount off list token rates on top of self-serve architectural optimizations.
