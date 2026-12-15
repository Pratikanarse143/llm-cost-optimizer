# Product Metrics — TokenAudit by Meterline

## North Star Metric
**Qualified High-Savings Leads Captured per Week (Reports with `>$1,000/mo` identified savings that submit an email or book a Meterline call).**

Why not Daily Active Users? A cost optimizer is episodic—an engineering team audits their LLM stack two to four times a year when bills spike or new models ship. Optimizing for DAU would incentivize noisy notifications or gimmicks. Optimizing for *Qualified High-Savings Leads* aligns directly with Meterline's unit economics: it requires both genuine utility (visitors must finish an audit and trust the numbers) and commercial fit (`>$1,000/mo` waste).

## 3 Input Metrics That Drive the North Star
1. **Review-to-Results Completion Rate (`% of visitors entering Stage 1/2 who calculate Stage 3 Results`):** Measures whether plain-English extraction and the `· Inferred` review table feel fast and accurate rather than tedious. Target: **>= 45%**.
2. **Public Share Rate (`% of completed audits that generate a /r/:id URL`):** Measures internal virality—engineers copying the sanitized report URL into `#eng-leadership` or Slack for their CTO/CFO, which brings fresh teams into the top of the funnel. Target: **>= 20%**.
3. **High-Savings Post-Result Conversion Rate (`% of >$1k/mo audits that submit email or book a call`):** Measures trust in the waterfall math and clarity of Meterline's 20% committed-capacity value proposition. Target: **>= 15%**.

## What I Would Instrument First
1. **Funnel step transitions (`intake_submitted` -> `intake_fallback_triggered` -> `results_viewed` -> `share_url_created` -> `lead_submitted`):** Emitted cleanly on the client/server with zero PII, bucketed by savings tier (`<$50`, `$50–$999`, `>=$1,000/mo`) and whether AI intake succeeded or fell back to manual entry.
2. **Inferred-field edit rate:** Which `· Inferred` fields (input tokens, prefix %, batch %) users override most frequently, so we can calibrate our intake prompt defaults against real user stacks.

## What Number Would Make Me Change Direction
If **100+ `>$1,000/mo` audits complete** over two weeks and **< 3% submit their email or click "Book Meterline Capacity Call"** (below one-fifth of our 15% target), I would pause top-of-funnel acquisition and revisit trust and positioning: either engineers don't trust the model downgrade benchmarks enough to share/act, or Meterline's 20% committed-capacity hook isn't differentiated enough vs. self-serve caching. That signal would trigger adding the live side-by-side prompt spot-check bonus feature before spending more time on distribution.
