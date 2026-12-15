package com.llmcostoptimizer.optimizer;

import com.llmcostoptimizer.costengine.CatalogModel;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.math.MathContext;
import java.math.RoundingMode;

@Component
public class BatchPricingCalculator {

    private static final BigDecimal ONE_HUNDRED = new BigDecimal("100");

    public record BatchResult(BigDecimal savingsUsd, String note) {}

    public BatchResult calculate(
            CatalogModel model,
            BigDecimal postDowngradeUsd,
            BigDecimal cachingSavingsUsd,
            BigDecimal postCachingUsd,
            int batchEligiblePct
    ) {
        if (batchEligiblePct <= 0 || postCachingUsd.compareTo(BigDecimal.ZERO) <= 0) {
            return new BatchResult(BigDecimal.ZERO, "No async traffic flagged for batch processing.");
        }
        if (!model.isSupportsBatch() || model.getBatchDiscount().compareTo(BigDecimal.ZERO) <= 0) {
            return new BatchResult(
                    BigDecimal.ZERO,
                    model.getDisplayName() + " does not offer an additional batch discount."
            );
        }

        int clampedPct = Math.min(100, Math.max(0, batchEligiblePct));
        BigDecimal batchFraction = BigDecimal.valueOf(clampedPct).divide(ONE_HUNDRED, MathContext.DECIMAL64);
        int discountPct = model.getBatchDiscount().multiply(ONE_HUNDRED).setScale(0, RoundingMode.HALF_UP).intValue();

        if (model.isBatchStacksWithCache()) {
            BigDecimal savings = postCachingUsd
                    .multiply(batchFraction, MathContext.DECIMAL64)
                    .multiply(model.getBatchDiscount(), MathContext.DECIMAL64);
            return new BatchResult(
                    savings,
                    clampedPct + "% of traffic shifted to " + model.getProviderDisplayName()
                            + " Batch (" + discountPct + "% off)."
            );
        }

        // Prevent double-counting on providers where batch discount does not stack with prompt cache
        BigDecimal grossBatchDelta = postDowngradeUsd
                .multiply(batchFraction, MathContext.DECIMAL64)
                .multiply(model.getBatchDiscount(), MathContext.DECIMAL64);
        BigDecimal cacheOnBatchShare = cachingSavingsUsd.multiply(batchFraction, MathContext.DECIMAL64);
        BigDecimal netSavings = grossBatchDelta.subtract(cacheOnBatchShare, MathContext.DECIMAL64).max(BigDecimal.ZERO);

        return new BatchResult(
                netSavings,
                model.getProviderDisplayName() + " Batch (" + discountPct + "% off) applied on "
                        + clampedPct + "% async share without double-counting cache."
        );
    }
}
