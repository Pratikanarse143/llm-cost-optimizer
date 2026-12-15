# Go-To-Market Plan — TokenAudit by Meterline

## Exact Target User
**VP of Engineering, Head of AI, or Staff Platform Engineer at a Series A–B B2B SaaS company** (15–80 employees, $2M–$15M ARR) running 2–6 production LLM features (support copilot, document extraction, RAG search) whose API bill sits between **$3,000 and $35,000/month**. They care about gross margin compression and latency, not saving $12/month on a hobby project.

## The Trigger Moment
Finance or the CFO drops a Slack message in `#eng-leadership`: *"Our OpenAI + Anthropic invoice jumped 42% this quarter and gross margin dipped below 70%—what's driving it?"* The engineer immediately searches Google and Hacker News for `"reduce OpenAI API bill without switching everything"`, `"prompt caching savings calculator"`, or `"cheaper alternative to GPT-4o for classification"`.

## Where They Spend Time Online
- **Communities & Newsletters:** Hacker News (`Show HN`), Pragmatic Engineer (Gergely Orosz), Latent Space newsletter & Discord, AI Engineer World's Fair Slack, r/LocalLLaMA and r/LLMDevs.
- **Technical Discords & X Lists:** LiteLLM Discord, LangChain/LangGraph community channels, Simon Willison's blog readership, and engineering-leader X lists following model benchmarkers (Artificial Analysis, Ethan Mollick, Swyx).

## Getting the First 100 Users in 30 Days ($0 Paid Budget)
1. **Days 1–7 — Launch a "No-BS LLM Cost Teardown" on Show HN & X:** Publish a concise post showing three real production archetypes (support bot, nightly ticket tagger, RAG search) with exact non-double-counting waterfall math and link straight to TokenAudit with zero login gate. Target 35–40 qualified auditors from HN/X comments.
2. **Days 8–18 — Direct Open-Source Ecosystem Value Drops:** Share a GitHub Gist + short benchmark post in the LiteLLM, Langfuse, and Helicone Discords showing how Groq's non-stacking cache/batch rules and Anthropic's 5-min TTL break naive cost estimators. Link TokenAudit as the interactive calculator. Target 30–35 users.
3. **Days 19–30 — Founder & Engineering Lead Benchmarks:** Cold-DM 40 Series A/B engineering leads who recently posted about LLM evals or margin tuning on X/LinkedIn with a 2-sentence teardown of one public workload pattern and a link to run their own stack. Target 25–30 users.

## Meterline's Unfair Distribution Channel
**Outbound "Pre-Audited Waste" using Meterline Gateway Telemetry & Prospect Benchmarks:** Only Meterline sees anonymized aggregate token ratios across live customer traffic (e.g., "68% of B2B support workloads fail to hit the 1,024-token cache threshold or leave 40% batchable extraction on frontier models"). Meterline can embed a *"Run your own numbers"* link inside every quarterly API capacity quote and renewal check-in sent by Meterline sales engineers—turning existing prospect conversations and churned/stalled enterprise leads into viral `/r/:id` shares inside engineering Slack channels.

## What Good Week-1 Numbers Look Like
- **120+ completed audits** (users reaching Stage 3 Results, not just landing page views)
- **35%+ completion rate** from Plain-English Intake / Manual Form to Results
- **20+ shareable `/r/:id` URLs created** (proving engineers screenshot/share results with CFOs or co-founders)
- **6–10 high-savings (`>$1,000/mo`) email captures or Meterline call requests**
