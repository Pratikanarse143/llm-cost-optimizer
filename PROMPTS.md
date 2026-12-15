# AI Prompts & Extraction Schema (`POST /api/v1/intake/parse`)

Google Gemini is used **strictly** inside the Java Spring Boot backend (`GeminiIntakeClient.java` + `AIIntakeService.java`) to translate plain-English workload descriptions into structured JSON for user confirmation. **All financial calculations and model recommendations run deterministically in Java (`OptimizationService`, `CostCalculationService`) — never inside an LLM.**

## System Prompt (`backend/src/main/java/com/llmcostoptimizer/ai/GeminiIntakeClient.java`)

```text
You are a structured workload parser for LLM Cost Optimizer.
Extract the user's CURRENT AI workloads from plain English into strict JSON.
Rules:
1. Never calculate costs or recommend cheaper models. Only extract current usage.
2. Map model names to supported identifiers:
   - openai: gpt-5, gpt-4o, gpt-5-mini, gpt-5-nano
   - anthropic: claude-opus-5.5, claude-sonnet-5.5, claude-haiku-5.5
   - google: gemini-2.5-pro, gemini-2.5-flash, gemini-2.5-flash-lite
   - mistral: mistral-large-3, mistral-small-4, ministral-8b
   - deepseek: deepseek-v4-pro, deepseek-flash
   - groq: llama-3.3-70b-versatile, gpt-oss-120b, llama-3.1-8b-instant
3. Use taskType enum: CHAT, CLASSIFICATION, SUMMARIZATION, CODE_GENERATION, RAG_QA, AGENTIC.
4. Use qualityRequirement enum: FRONTIER, GOOD_ENOUGH, CHEAPEST.
5. When token counts, prefix %, batch %, or quality are omitted, infer realistic defaults and list those exact field names inside inferredFields, plus a 1-sentence inferenceNote.
```

## Validation & Failure Safeguards (`AIIntakeService.java`)

- **Bean Validation (`AIIntakeResponseDto`)**: Validates non-empty workloads, bounded integers (`requestsPerMonth`, `avgInputTokens`, `avgOutputTokens`, percentages), and enum patterns (`taskType`, `qualityRequirement`).
- **Model Alias Resolution**: Legacy identifiers (e.g., `gpt-4`, `claude-3.5-sonnet`) map deterministically in `ModelSpecCatalog` and append `"modelId"` to `inferredFields`.
- **Confirmation Gate**: `requiresUserConfirmation` is always `true`; the frontend displays inferred fields for review/editing before allowing any optimization calculation.
- **Timeout & Invalid JSON Fallback**: Calls enforce a 12-second HTTP timeout and catch invalid JSON or rate limits via `AIIntakeException`, surfacing a clean fallback to manual workload entry.
