# Unit Economics — TokenAudit by Meterline

## Value of a Converted Meterline Customer
Assume a typical qualified lead from TokenAudit spends **$8,000/month** today on LLM APIs and uncovers **$3,200/month** in total optimization (half from self-serve changes, bringing their baseline to $4,800/mo, plus Meterline's 20% committed capacity discount on routed volume).

- **Meterline Contract Size:** Average committed-use contract of **$4,000/month** ($48,000 ACV).
- **Gross Margin Assumption:** Meterline buys wholesale committed capacity from model providers at ~32% below list and passes 20% discount to customers plus routing spread -> **15% net gross margin** on API pass-through + gateway fee, yielding **$600/month ($7,200/year) gross profit per customer**.
- **Customer Lifetime:** With 18-month average retention (4.5% monthly logo churn or better via annual commits), **LTV = $10,800 gross profit** (conservatively `$7,200` on a 12-month commit).

## Customer Acquisition Cost (CAC) by GTM Channel
1. **Show HN / X Technical Teardowns + Viral `/r/:id` Shares:**
   - Direct ad spend: `$0`. Engineering + content creation time (~15 hrs @ $100/hr loaded = $1,500 amortized across ~60 audits -> **$25 per audit**).
   - If 5% book a call and 20% close (1% audit-to-customer): **CAC = $2,500**.
2. **Developer Discords & Open-Source Tooling Communities (LiteLLM / Langfuse):**
   - Time cost (~10 hrs/mo = $1,000 for ~40 audits -> **$25 per audit**). At 1.2% audit-to-customer: **CAC = $2,083**.
3. **Meterline Sales-Engineer Pre-Audit Channel (Unfair Channel):**
   - Near-zero incremental CAC (**~$300–$600**) because prospects are already in Meterline's pipeline; TokenAudit accelerates deal velocity rather than sourcing cold top-of-funnel.
4. **Blended Organic Tool Ops Cost:** Hosting (Cloud Run + Cloud SQL + Resend + capped `<$135/mo` Gemini API ceiling) costs **~$180/month**.

## Required Conversion Rates for Profitability
With a **12-month payback target** on `$7,200` Year-1 gross profit, blended CAC must stay **under $2,400** (LTV:CAC >= 3:1; 4.5x on 18-month LTV).

Let's trace the funnel per **1,000 completed audits**:
- **Audit -> Qualified Lead (`>$1k/mo` savings, email captured):** 15% = 150 leads
- **Lead -> Call Booked:** 20% = 30 calls booked (3.0% of audits)
- **Call Booked -> Paying Customer:** 25% = **7.5 paying customers** (0.75% overall audit-to-customer)

At 7.5 customers per 1,000 audits:
- **Gross Profit Generated (Year 1):** `7.5 * $7,200 = $54,000` (18-mo LTV: `$81,000`)
- **Total Content + Hosting Cost for 1,000 Audits:** ~$4,500 -> **Implied CAC = $600** (18x 18-month LTV:CAC, ~1-month payback!).
Even if organic conversion drops 3x lower (0.25% audit-to-customer = 2.5 customers per 1,000 audits), CAC is `$1,800` against `$10,800` LTV (6:1 LTV:CAC), comfortably profitable.

## Path to $1M ARR in 18 Months
Meterline's $1M ARR target can mean either **$1M in committed-spend ARR** or **$1M in net Meterline gross-margin ARR**:
- **At $48,000 ACV (gross spend):** Only **21 customers** are required (~1.2 new customers/month). At 0.75% audit-to-close, that needs **2,800 completed audits over 18 months (~155/month)**.
- **At $7,200 net gross-profit/year per customer ($1M net margin ARR):** Requires **139 paying customers** over 18 months (~7.7/month). At 0.75% audit-to-close, TokenAudit must drive **~18,500 completed audits (~1,030/month)**, which requires adding a viral loop (`>= 1.25` `/r/:id` shares per high-savings audit) plus an embeddable blog/docs calculator widget and SEO pages targeting `"<Model> vs <Model> cost calculator"`.
