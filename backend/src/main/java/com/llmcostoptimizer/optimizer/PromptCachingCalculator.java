package com.llmcostoptimizer.optimizer;

import com.llmcostoptimizer.costengine.CatalogModel;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.math.MathContext;
import java.math.RoundingMode;

@Component
public class PromptCachingCalculator {

    private static final BigDecimal ONE_HUNDRED = new BigDecimal("100");
    private static final BigDecimal ONE_MILLION = new BigDecimal("1000000");
    private static final BigDecimal MINUTES_PER_MONTH = new BigDecimal("43200");
    private static final BigDecimal MAX_MISS_RATE = new BigDecimal("0.80");

    public record CachingResult(BigDecimal savingsUsd, String note) {}

    public CachingResult calculate(
            CatalogModel model,
            long requestsPerMonth,
            int avgInputTokens,
            int repeatedPrefixPct
    ) {
        if (repeatedPrefixPct <= 0 || requestsPerMonth <= 0 || avgInputTokens <= 0) {
            return new CachingResult(BigDecimal.ZERO, "No repeated prompt prefix configured.");
        }
        if (!model.isSupportsCaching()) {
            return new CachingResult(
                    BigDecimal.ZERO,
                    model.getDisplayName() + " does not expose discounted prompt caching."
            );
        }

        int clampedPct = Math.min(100, Math.max(0, repeatedPrefixPct));
        BigDecimal prefixFraction = BigDecimal.valueOf(clampedPct)
                .divide(ONE_HUNDRED, MathContext.DECIMAL64);
        BigDecimal prefixTokensPerReq = BigDecimal.valueOf(avgInputTokens)
                .multiply(prefixFraction, MathContext.DECIMAL64);

        if (prefixTokensPerReq.compareTo(BigDecimal.valueOf(model.getMinPrefixTokens())) < 0) {
            return new CachingResult(
                    BigDecimal.ZERO,
                    "Repeated prefix (~" + prefixTokensPerReq.setScale(0, RoundingMode.HALF_UP)
                            + " tokens) is below " + model.getDisplayName() + "'s "
                            + model.getMinPrefixTokens() + "-token cache minimum."
            );
        }

        BigDecimal prefixMillions = BigDecimal.valueOf(requestsPerMonth)
                .multiply(prefixTokensPerReq, MathContext.DECIMAL64)
                .divide(ONE_MILLION, MathContext.DECIMAL64);

        BigDecimal uncachedCost = prefixMillions.multiply(model.getInputPer1M(), MathContext.DECIMAL64);

        int ttlMinutes = Math.max(1, model.getCacheTtlMinutes());
        BigDecimal windowsPerMonth = MINUTES_PER_MONTH.divide(BigDecimal.valueOf(ttlMinutes), MathContext.DECIMAL64);
        BigDecimal rawMissRate = windowsPerMonth.divide(BigDecimal.valueOf(Math.max(1L, requestsPerMonth)), MathContext.DECIMAL64);
        BigDecimal missRate = rawMissRate.min(MAX_MISS_RATE);
        BigDecimal hitRate = BigDecimal.ONE.subtract(missRate, MathContext.DECIMAL64);

        BigDecimal weightedRate = hitRate.multiply(model.getCacheReadPer1M(), MathContext.DECIMAL64)
                .add(missRate.multiply(model.getCacheWritePer1M(), MathContext.DECIMAL64), MathContext.DECIMAL64);
        BigDecimal cachedCost = prefixMillions.multiply(weightedRate, MathContext.DECIMAL64);

        BigDecimal netSavings = uncachedCost.subtract(cachedCost, MathContext.DECIMAL64).max(BigDecimal.ZERO);
        if (netSavings.compareTo(new BigDecimal("0.01")) <= 0) {
            return new CachingResult(
                    BigDecimal.ZERO,
                    "Request volume is too sparse to amortize cache write TTL overhead."
            );
        }

        int hitPct = hitRate.multiply(ONE_HUNDRED).setScale(0, RoundingMode.HALF_UP).intValue();
        return new CachingResult(
                netSavings,
                "Caches ~" + prefixTokensPerReq.setScale(0, RoundingMode.HALF_UP)
                        + " prefix tokens (" + hitPct + "% estimated cache hit rate)."
        );
    }
}
