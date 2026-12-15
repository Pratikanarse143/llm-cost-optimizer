package com.llmcostoptimizer.optimizer;

import com.llmcostoptimizer.costengine.CatalogModel;
import com.llmcostoptimizer.costengine.CostCalculationService;
import com.llmcostoptimizer.costengine.ModelSpecCatalog;
import com.llmcostoptimizer.service.ModelRecommendationService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.math.MathContext;
import java.math.RoundingMode;
import java.util.Comparator;
import java.util.Map;

@Component
@RequiredArgsConstructor
public class IntelligentRoutingCalculator {

    private static final BigDecimal ONE_HUNDRED = new BigDecimal("100");

    private static final Map<String, RoutingRule> ROUTING_RULES = Map.of(
            "CLASSIFICATION", new RoutingRule(new BigDecimal("0.60"),
                    "Assumed split: 60% high-confidence inputs routed to a small model, 40% to the primary model."),
            "SUMMARIZATION", new RoutingRule(new BigDecimal("0.45"),
                    "Assumed split: 45% short/single-topic documents routed to a lightweight tier, 55% to primary."),
            "CHAT", new RoutingRule(new BigDecimal("0.40"),
                    "Assumed split: 40% routine FAQs/greetings routed to a small model, 60% complex turns on primary."),
            "RAG_QA", new RoutingRule(new BigDecimal("0.35"),
                    "Assumed split: 35% direct single-chunk lookups routed to a compact model, 65% multi-hop queries on primary."),
            "CODE_GENERATION", new RoutingRule(new BigDecimal("0.25"),
                    "Assumed split: 25% boilerplate/lint tasks routed to a compact model, 75% architecture/logic on primary."),
            "AGENTIC", new RoutingRule(new BigDecimal("0.20"),
                    "Assumed split: 20% simple formatting/validation steps routed to a compact model, 80% planning on primary.")
    );

    private record RoutingRule(BigDecimal simpleShare, String rationale) {}

    public record RoutingResult(
            String targetModelId,
            String targetModelName,
            int splitPct,
            BigDecimal savingsUsd,
            String rationale
    ) {}

    private final ModelSpecCatalog catalog;
    private final CostCalculationService costCalculationService;
    private final ModelRecommendationService recommendationService;

    public RoutingResult calculate(
            CatalogModel primaryModel,
            String taskType,
            String qualityRequirement,
            long requestsPerMonth,
            int avgInputTokens,
            int avgOutputTokens,
            BigDecimal postDowngradeUsd,
            BigDecimal postBatchUsd
    ) {
        if ("CHEAPEST".equals(qualityRequirement)) {
            return new RoutingResult(null, null, 0, BigDecimal.ZERO,
                    "100% of requests already assigned to the cheapest capable model.");
        }
        if (primaryModel.getTier() == CatalogModel.Tier.SMALL || postBatchUsd.compareTo(BigDecimal.ZERO) <= 0) {
            return new RoutingResult(null, null, 0, BigDecimal.ZERO,
                    "Already running on the smallest capable tier for this task.");
        }

        CatalogModel bestSmall = catalog.getAllModels().stream()
                .filter(m -> m.getTier() == CatalogModel.Tier.SMALL)
                .filter(m -> recommendationService.meetsQualityRequirement(m.capabilityFor(taskType), "CHEAPEST"))
                .min(Comparator.comparing(m -> costCalculationService.calculateMonthlyCost(m, requestsPerMonth, avgInputTokens, avgOutputTokens)))
                .orElse(null);

        if (bestSmall == null) {
            return new RoutingResult(null, null, 0, BigDecimal.ZERO,
                    "No smaller model meets baseline capability safety for " + taskType + ".");
        }

        BigDecimal smallCost = costCalculationService.calculateMonthlyCost(bestSmall, requestsPerMonth, avgInputTokens, avgOutputTokens);
        if (postDowngradeUsd.compareTo(BigDecimal.ZERO) <= 0 || smallCost.compareTo(postDowngradeUsd) >= 0) {
            return new RoutingResult(null, null, 0, BigDecimal.ZERO,
                    "Primary model is already lower cost than compact routing alternatives.");
        }

        RoutingRule rule = ROUTING_RULES.getOrDefault(taskType, ROUTING_RULES.get("CHAT"));
        BigDecimal unitReductionRatio = BigDecimal.ONE.subtract(
                smallCost.divide(postDowngradeUsd, MathContext.DECIMAL64),
                MathContext.DECIMAL64
        ).max(BigDecimal.ZERO);

        BigDecimal savings = postBatchUsd
                .multiply(rule.simpleShare(), MathContext.DECIMAL64)
                .multiply(unitReductionRatio, MathContext.DECIMAL64);

        int splitPct = rule.simpleShare().multiply(ONE_HUNDRED).setScale(0, RoundingMode.HALF_UP).intValue();
        return new RoutingResult(
                bestSmall.getModelId(),
                bestSmall.getDisplayName(),
                splitPct,
                savings,
                rule.rationale()
        );
    }
}
