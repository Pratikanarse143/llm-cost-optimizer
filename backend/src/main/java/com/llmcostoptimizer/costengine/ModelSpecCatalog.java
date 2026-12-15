package com.llmcostoptimizer.costengine;

import com.llmcostoptimizer.costengine.CatalogModel.Capability;
import com.llmcostoptimizer.costengine.CatalogModel.Tier;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;
import java.util.Optional;

@Component
public class ModelSpecCatalog {

    private static final Map<String, String> ALIASES = Map.ofEntries(
            Map.entry("gpt-4", "gpt-4o"),
            Map.entry("gpt-4-turbo", "gpt-4o"),
            Map.entry("gpt4o", "gpt-4o"),
            Map.entry("claude-3.5-sonnet", "claude-sonnet-5.5"),
            Map.entry("claude-3-5-sonnet", "claude-sonnet-5.5"),
            Map.entry("claude-3-opus", "claude-opus-5.5"),
            Map.entry("claude-3-haiku", "claude-haiku-5.5"),
            Map.entry("gemini-1.5-pro", "gemini-2.5-pro"),
            Map.entry("gemini-1.5-flash", "gemini-2.5-flash"),
            Map.entry("deepseek-v3", "deepseek-flash"),
            Map.entry("deepseek-chat", "deepseek-flash")
    );

    private final List<CatalogModel> models = List.of(
            // OpenAI
            model("gpt-5", "openai", "OpenAI", "GPT-5", Tier.FLAGSHIP, "1.25", "10.00",
                    true, "0.125", "1.25", 1024, 10, true, "0.50", true,
                    caps(Capability.FRONTIER, Capability.FRONTIER, Capability.FRONTIER, Capability.FRONTIER, Capability.FRONTIER, Capability.FRONTIER),
                    "https://openai.com/api/pricing/"),
            model("gpt-4o", "openai", "OpenAI", "GPT-4o", Tier.FLAGSHIP, "2.50", "10.00",
                    true, "1.25", "2.50", 1024, 10, true, "0.50", true,
                    caps(Capability.STRONG, Capability.FRONTIER, Capability.FRONTIER, Capability.STRONG, Capability.STRONG, Capability.STRONG),
                    "https://openai.com/api/pricing/"),
            model("gpt-5-mini", "openai", "OpenAI", "GPT-5 mini", Tier.MID_TIER, "0.25", "2.00",
                    true, "0.025", "0.25", 1024, 10, true, "0.50", true,
                    caps(Capability.STRONG, Capability.FRONTIER, Capability.FRONTIER, Capability.STRONG, Capability.STRONG, Capability.CAPABLE),
                    "https://openai.com/api/pricing/"),
            model("gpt-5-nano", "openai", "OpenAI", "GPT-5 nano", Tier.SMALL, "0.05", "0.40",
                    true, "0.005", "0.05", 1024, 10, true, "0.50", true,
                    caps(Capability.CAPABLE, Capability.CAPABLE, Capability.CAPABLE, Capability.UNSUITABLE, Capability.CAPABLE, Capability.UNSUITABLE),
                    "https://openai.com/api/pricing/"),

            // Anthropic
            model("claude-opus-5.5", "anthropic", "Anthropic", "Claude Opus 5.5", Tier.FLAGSHIP, "4.00", "20.00",
                    true, "0.20", "5.00", 1024, 5, true, "0.50", true,
                    caps(Capability.FRONTIER, Capability.FRONTIER, Capability.FRONTIER, Capability.FRONTIER, Capability.FRONTIER, Capability.FRONTIER),
                    "https://www.anthropic.com/pricing"),
            model("claude-sonnet-5.5", "anthropic", "Anthropic", "Claude Sonnet 5.5", Tier.MID_TIER, "2.00", "10.00",
                    true, "0.10", "2.50", 1024, 5, true, "0.50", true,
                    caps(Capability.FRONTIER, Capability.FRONTIER, Capability.FRONTIER, Capability.FRONTIER, Capability.FRONTIER, Capability.STRONG),
                    "https://www.anthropic.com/pricing"),
            model("claude-haiku-5.5", "anthropic", "Anthropic", "Claude Haiku 5.5", Tier.SMALL, "0.10", "0.50",
                    true, "0.01", "0.125", 1024, 5, true, "0.50", true,
                    caps(Capability.CAPABLE, Capability.STRONG, Capability.STRONG, Capability.CAPABLE, Capability.CAPABLE, Capability.UNSUITABLE),
                    "https://www.anthropic.com/pricing"),

            // Google Gemini
            model("gemini-2.5-pro", "google", "Google (Gemini)", "Gemini 2.5 Pro", Tier.FLAGSHIP, "1.25", "10.00",
                    true, "0.125", "1.25", 1024, 60, true, "0.50", true,
                    caps(Capability.FRONTIER, Capability.FRONTIER, Capability.FRONTIER, Capability.FRONTIER, Capability.FRONTIER, Capability.FRONTIER),
                    "https://ai.google.dev/gemini-api/docs/pricing"),
            model("gemini-2.5-flash", "google", "Google (Gemini)", "Gemini 2.5 Flash", Tier.MID_TIER, "0.30", "2.50",
                    true, "0.03", "0.30", 1024, 60, true, "0.50", true,
                    caps(Capability.STRONG, Capability.FRONTIER, Capability.FRONTIER, Capability.STRONG, Capability.FRONTIER, Capability.STRONG),
                    "https://ai.google.dev/gemini-api/docs/pricing"),
            model("gemini-2.5-flash-lite", "google", "Google (Gemini)", "Gemini 2.5 Flash-Lite", Tier.SMALL, "0.10", "0.40",
                    true, "0.01", "0.10", 1024, 60, true, "0.50", true,
                    caps(Capability.CAPABLE, Capability.STRONG, Capability.CAPABLE, Capability.CAPABLE, Capability.CAPABLE, Capability.UNSUITABLE),
                    "https://ai.google.dev/gemini-api/docs/pricing"),

            // Mistral
            model("mistral-large-3", "mistral", "Mistral", "Mistral Large 3", Tier.FLAGSHIP, "0.50", "1.50",
                    true, "0.05", "0.50", 1024, 30, true, "0.50", true,
                    caps(Capability.STRONG, Capability.FRONTIER, Capability.FRONTIER, Capability.STRONG, Capability.STRONG, Capability.STRONG),
                    "https://mistral.ai/pricing"),
            model("mistral-small-4", "mistral", "Mistral", "Mistral Small 4", Tier.MID_TIER, "0.15", "0.60",
                    true, "0.015", "0.15", 1024, 30, true, "0.50", true,
                    caps(Capability.CAPABLE, Capability.STRONG, Capability.STRONG, Capability.CAPABLE, Capability.CAPABLE, Capability.UNSUITABLE),
                    "https://mistral.ai/pricing"),
            model("ministral-8b", "mistral", "Mistral", "Ministral 8B", Tier.SMALL, "0.10", "0.10",
                    false, "0.10", "0.10", 0, 0, true, "0.50", false,
                    caps(Capability.CAPABLE, Capability.CAPABLE, Capability.CAPABLE, Capability.UNSUITABLE, Capability.UNSUITABLE, Capability.UNSUITABLE),
                    "https://mistral.ai/pricing"),

            // DeepSeek
            model("deepseek-v4-pro", "deepseek", "DeepSeek", "DeepSeek V4 Pro", Tier.FLAGSHIP, "1.32", "3.96",
                    true, "0.044", "1.32", 64, 60, true, "0.50", true,
                    caps(Capability.FRONTIER, Capability.FRONTIER, Capability.FRONTIER, Capability.FRONTIER, Capability.STRONG, Capability.FRONTIER),
                    "https://api-docs.deepseek.com/quick_start/pricing"),
            model("deepseek-flash", "deepseek", "DeepSeek", "DeepSeek Flash", Tier.MID_TIER, "0.30", "1.20",
                    true, "0.006", "0.30", 64, 60, true, "0.50", true,
                    caps(Capability.STRONG, Capability.FRONTIER, Capability.STRONG, Capability.STRONG, Capability.STRONG, Capability.CAPABLE),
                    "https://api-docs.deepseek.com/quick_start/pricing"),

            // Groq
            model("llama-3.3-70b-versatile", "groq", "Groq", "Llama 3.3 70B Versatile", Tier.FLAGSHIP, "0.59", "0.79",
                    true, "0.295", "0.59", 1024, 15, true, "0.50", false,
                    caps(Capability.STRONG, Capability.STRONG, Capability.STRONG, Capability.CAPABLE, Capability.STRONG, Capability.CAPABLE),
                    "https://groq.com/pricing"),
            model("gpt-oss-120b", "groq", "Groq", "GPT-OSS 120B", Tier.MID_TIER, "0.15", "0.60",
                    true, "0.075", "0.15", 1024, 15, true, "0.50", false,
                    caps(Capability.STRONG, Capability.FRONTIER, Capability.STRONG, Capability.STRONG, Capability.STRONG, Capability.CAPABLE),
                    "https://groq.com/pricing"),
            model("llama-3.1-8b-instant", "groq", "Groq", "Llama 3.1 8B Instant", Tier.SMALL, "0.05", "0.08",
                    true, "0.025", "0.05", 1024, 15, true, "0.50", false,
                    caps(Capability.CAPABLE, Capability.CAPABLE, Capability.CAPABLE, Capability.UNSUITABLE, Capability.UNSUITABLE, Capability.UNSUITABLE),
                    "https://groq.com/pricing")
    );

    public List<CatalogModel> getAllModels() {
        return models;
    }

    public Optional<CatalogModel> findById(String rawId) {
        if (rawId == null || rawId.isBlank()) {
            return Optional.empty();
        }
        String normalized = ALIASES.getOrDefault(rawId.trim().toLowerCase(), rawId.trim().toLowerCase());
        return models.stream()
                .filter(m -> m.getModelId().equalsIgnoreCase(normalized))
                .findFirst();
    }

    public CatalogModel resolveOrDefault(String rawId) {
        return findById(rawId).orElseGet(() -> findById("gpt-4o").orElseThrow());
    }

    private static CatalogModel model(
            String id, String provider, String providerDisplayName, String displayName,
            Tier tier, String inPer1M, String outPer1M,
            boolean supportsCaching, String cacheRead, String cacheWrite, int minPrefix, int ttl,
            boolean supportsBatch, String batchDiscount, boolean batchStacks,
            Map<String, Capability> caps, String url
    ) {
        return CatalogModel.builder()
                .modelId(id)
                .provider(provider)
                .providerDisplayName(providerDisplayName)
                .displayName(displayName)
                .tier(tier)
                .inputPer1M(new BigDecimal(inPer1M))
                .outputPer1M(new BigDecimal(outPer1M))
                .supportsCaching(supportsCaching)
                .cacheReadPer1M(new BigDecimal(cacheRead))
                .cacheWritePer1M(new BigDecimal(cacheWrite))
                .minPrefixTokens(minPrefix)
                .cacheTtlMinutes(ttl)
                .supportsBatch(supportsBatch)
                .batchDiscount(new BigDecimal(batchDiscount))
                .batchStacksWithCache(batchStacks)
                .taskCapabilities(caps)
                .pricingUrl(url)
                .build();
    }

    private static Map<String, Capability> caps(
            Capability chat, Capability classification, Capability summarization,
            Capability code, Capability rag, Capability agentic
    ) {
        return Map.of(
                "CHAT", chat,
                "CLASSIFICATION", classification,
                "SUMMARIZATION", summarization,
                "CODE_GENERATION", code,
                "RAG_QA", rag,
                "AGENTIC", agentic
        );
    }
}
