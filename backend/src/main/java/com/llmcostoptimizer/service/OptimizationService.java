package com.llmcostoptimizer.service;

import com.llmcostoptimizer.costengine.CatalogModel;
import com.llmcostoptimizer.costengine.CostCalculationService;
import com.llmcostoptimizer.costengine.ModelSpecCatalog;
import com.llmcostoptimizer.dto.OptimizationReportResponseDto;
import com.llmcostoptimizer.dto.OptimizationReportResponseDto.AlternativeModelDto;
import com.llmcostoptimizer.dto.OptimizationReportResponseDto.WorkloadBreakdownDto;
import com.llmcostoptimizer.dto.WorkloadRequestDto;
import com.llmcostoptimizer.optimizer.BatchPricingCalculator;
import com.llmcostoptimizer.optimizer.CommittedCapacityCalculator;
import com.llmcostoptimizer.optimizer.IntelligentRoutingCalculator;
import com.llmcostoptimizer.optimizer.PromptCachingCalculator;
import com.llmcostoptimizer.service.ModelRecommendationService.RankedCandidate;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.math.MathContext;
import java.math.RoundingMode;
import java.time.Instant;
import java.util.ArrayList;
import java.util.List;

@Service
@RequiredArgsConstructor
public class OptimizationService {

    private static final BigDecimal TWELVE = new BigDecimal("12");
    private static final BigDecimal ONE_HUNDRED = new BigDecimal("100");
    private static final BigDecimal DOWNGRADE_THRESHOLD = new BigDecimal("0.001");

    private final ModelSpecCatalog catalog;
    private final CostCalculationService costCalculationService;
    private final ModelRecommendationService recommendationService;
    private final PromptCachingCalculator cachingCalculator;
    private final BatchPricingCalculator batchCalculator;
    private final IntelligentRoutingCalculator routingCalculator;
    private final CommittedCapacityCalculator committedCalculator;

    public OptimizationReportResponseDto calculateOptimization(String title, List<WorkloadRequestDto> workloads) {
        List<WorkloadBreakdownDto> lineResults = new ArrayList<>();

        BigDecimal totalCurrent = BigDecimal.ZERO;
        BigDecimal totalSelfServe = BigDecimal.ZERO;
        BigDecimal totalFinal = BigDecimal.ZERO;
        BigDecimal totalDowngrade = BigDecimal.ZERO;
        BigDecimal totalCaching = BigDecimal.ZERO;
        BigDecimal totalBatch = BigDecimal.ZERO;
        BigDecimal totalRouting = BigDecimal.ZERO;
        BigDecimal totalCommitted = BigDecimal.ZERO;

        for (WorkloadRequestDto req : workloads) {
            CatalogModel currentModel = catalog.resolveOrDefault(req.getModelId());
            long requests = Math.max(0L, req.getRequestsPerMonth());
            int inTokens = Math.max(0, req.getAvgInputTokens());
            int outTokens = Math.max(0, req.getAvgOutputTokens());
            int prefixPct = Math.min(100, Math.max(0, req.getRepeatedPrefixPct()));
            int batchPct = Math.min(100, Math.max(0, req.getBatchEligiblePct()));

            // Step 0: Deterministic Baseline Monthly Cost
            BigDecimal currentMonthly = costCalculationService.calculateMonthlyCost(
                    currentModel, requests, inTokens, outTokens
            );

            // Step 1: Model Downgrade
            List<RankedCandidate> ranked = recommendationService.rankEligibleModels(
                    currentModel, req.getTaskType(), req.getQualityRequirement(),
                    requests, inTokens, outTokens
            );
            RankedCandidate cheapest = ranked.getFirst();
            boolean shouldDowngrade = cheapest.rawMonthlyCost().compareTo(currentMonthly.subtract(DOWNGRADE_THRESHOLD)) < 0;
            CatalogModel recommendedModel = shouldDowngrade ? cheapest.model() : currentModel;
            BigDecimal postDowngrade = shouldDowngrade ? cheapest.rawMonthlyCost() : currentMonthly;
            BigDecimal downgradeSavings = currentMonthly.subtract(postDowngrade, MathContext.DECIMAL64).max(BigDecimal.ZERO);

            // Step 2: Prompt Caching (strictly on recommendedModel)
            var cachingResult = cachingCalculator.calculate(recommendedModel, requests, inTokens, prefixPct);
            BigDecimal cachingSavings = cachingResult.savingsUsd().min(postDowngrade);
            BigDecimal postCaching = postDowngrade.subtract(cachingSavings, MathContext.DECIMAL64).max(BigDecimal.ZERO);

            // Step 3: Batch Pricing (strictly on remaining postCaching spend)
            var batchResult = batchCalculator.calculate(
                    recommendedModel, postDowngrade, cachingSavings, postCaching, batchPct
            );
            BigDecimal batchSavings = batchResult.savingsUsd().min(postCaching);
            BigDecimal postBatch = postCaching.subtract(batchSavings, MathContext.DECIMAL64).max(BigDecimal.ZERO);

            // Step 4: Intelligent Routing (on remaining postBatch spend)
            var routingResult = routingCalculator.calculate(
                    recommendedModel, req.getTaskType(), req.getQualityRequirement(),
                    requests, inTokens, outTokens, postDowngrade, postBatch
            );
            BigDecimal routingSavings = routingResult.savingsUsd().min(postBatch);
            BigDecimal postRouting = postBatch.subtract(routingSavings, MathContext.DECIMAL64).max(BigDecimal.ZERO);

            // Step 5: Committed Capacity (20% assignment assumption on remaining spend)
            BigDecimal committedSavings = committedCalculator.calculate(postRouting);
            BigDecimal finalMonthly = postRouting.subtract(committedSavings, MathContext.DECIMAL64).max(BigDecimal.ZERO);

            List<AlternativeModelDto> topThree = ranked.stream()
                    .limit(3)
                    .map(candidate -> AlternativeModelDto.builder()
                            .modelId(candidate.model().getModelId())
                            .modelName(candidate.model().getDisplayName())
                            .provider(candidate.model().getProviderDisplayName())
                            .tier(candidate.model().getTier().name())
                            .capabilityForTask(candidate.model().capabilityFor(req.getTaskType()).name())
                            .rawMonthlyCostUsd(costCalculationService.roundCurrency(candidate.rawMonthlyCost()))
                            .savingsVsCurrentUsd(costCalculationService.roundCurrency(
                                    currentMonthly.subtract(candidate.rawMonthlyCost(), MathContext.DECIMAL64).max(BigDecimal.ZERO)))
                            .tradeOffNote(recommendationService.buildTradeOffNote(candidate.model(), currentModel, req.getTaskType()))
                            .build())
                    .toList();

            String reasonSummary = buildReasonSummary(
                    currentModel, recommendedModel, req.getTaskType(), req.getQualityRequirement(),
                    downgradeSavings, cachingSavings, batchSavings, routingSavings
            );

            lineResults.add(WorkloadBreakdownDto.builder()
                    .workloadName(req.getName())
                    .currentProvider(currentModel.getProviderDisplayName())
                    .currentModelId(currentModel.getModelId())
                    .currentModelName(currentModel.getDisplayName())
                    .recommendedProvider(recommendedModel.getProviderDisplayName())
                    .recommendedModelId(recommendedModel.getModelId())
                    .recommendedModelName(recommendedModel.getDisplayName())
                    .routingTargetModelId(routingResult.targetModelId())
                    .routingTargetModelName(routingResult.targetModelName())
                    .routingSplitPct(routingResult.splitPct())
                    .routingReason(routingResult.rationale())
                    .requestsPerMonth(requests)
                    .avgInputTokens(inTokens)
                    .avgOutputTokens(outTokens)
                    .taskType(req.getTaskType())
                    .qualityRequirement(req.getQualityRequirement())
                    .currentMonthlyUsd(costCalculationService.roundCurrency(currentMonthly))
                    .postDowngradeUsd(costCalculationService.roundCurrency(postDowngrade))
                    .postCachingUsd(costCalculationService.roundCurrency(postCaching))
                    .postBatchUsd(costCalculationService.roundCurrency(postBatch))
                    .postRoutingUsd(costCalculationService.roundCurrency(postRouting))
                    .optimizedMonthlyUsd(costCalculationService.roundCurrency(finalMonthly))
                    .downgradeSavingsUsd(costCalculationService.roundCurrency(downgradeSavings))
                    .cachingSavingsUsd(costCalculationService.roundCurrency(cachingSavings))
                    .cachingNote(cachingResult.note())
                    .batchSavingsUsd(costCalculationService.roundCurrency(batchSavings))
                    .batchNote(batchResult.note())
                    .routingSavingsUsd(costCalculationService.roundCurrency(routingSavings))
                    .committedSavingsUsd(costCalculationService.roundCurrency(committedSavings))
                    .reasonSummary(reasonSummary)
                    .topThreeOptions(topThree)
                    .build());

            totalCurrent = totalCurrent.add(currentMonthly, MathContext.DECIMAL64);
            totalSelfServe = totalSelfServe.add(postRouting, MathContext.DECIMAL64);
            totalFinal = totalFinal.add(finalMonthly, MathContext.DECIMAL64);
            totalDowngrade = totalDowngrade.add(downgradeSavings, MathContext.DECIMAL64);
            totalCaching = totalCaching.add(cachingSavings, MathContext.DECIMAL64);
            totalBatch = totalBatch.add(batchSavings, MathContext.DECIMAL64);
            totalRouting = totalRouting.add(routingSavings, MathContext.DECIMAL64);
            totalCommitted = totalCommitted.add(committedSavings, MathContext.DECIMAL64);
        }

        BigDecimal selfServeSavings = totalCurrent.subtract(totalSelfServe, MathContext.DECIMAL64).max(BigDecimal.ZERO);
        BigDecimal totalSavings = totalCurrent.subtract(totalFinal, MathContext.DECIMAL64).max(BigDecimal.ZERO);
        BigDecimal annualSavings = totalSavings.multiply(TWELVE, MathContext.DECIMAL64);
        BigDecimal savingsPct = totalCurrent.compareTo(BigDecimal.ZERO) > 0
                ? totalSavings.divide(totalCurrent, MathContext.DECIMAL64).multiply(ONE_HUNDRED, MathContext.DECIMAL64)
                : BigDecimal.ZERO;

        String tierClassification = classifySavingsTier(totalSavings);
        String resolvedTitle = (title != null && !title.isBlank())
                ? title.trim()
                : "LLM Cost Optimization Audit";

        return OptimizationReportResponseDto.builder()
                .title(resolvedTitle)
                .createdAt(Instant.now())
                .currentMonthlyUsd(costCalculationService.roundCurrency(totalCurrent))
                .selfServeMonthlyUsd(costCalculationService.roundCurrency(totalSelfServe))
                .optimizedMonthlyUsd(costCalculationService.roundCurrency(totalFinal))
                .selfServeMonthlySavingsUsd(costCalculationService.roundCurrency(selfServeSavings))
                .committedMonthlySavingsUsd(costCalculationService.roundCurrency(totalCommitted))
                .monthlySavingsUsd(costCalculationService.roundCurrency(totalSavings))
                .annualSavingsUsd(costCalculationService.roundCurrency(annualSavings))
                .savingsPct(savingsPct.setScale(1, RoundingMode.HALF_UP))
                .downgradeSavingsUsd(costCalculationService.roundCurrency(totalDowngrade))
                .cachingSavingsUsd(costCalculationService.roundCurrency(totalCaching))
                .batchSavingsUsd(costCalculationService.roundCurrency(totalBatch))
                .routingSavingsUsd(costCalculationService.roundCurrency(totalRouting))
                .committedSavingsUsd(costCalculationService.roundCurrency(totalCommitted))
                .committedAssumptionLabel(CommittedCapacityCalculator.ASSUMPTION_LABEL)
                .tierClassification(tierClassification)
                .workloads(lineResults)
                .build();
    }

    private String classifySavingsTier(BigDecimal monthlySavings) {
        if (monthlySavings.compareTo(new BigDecimal("1000")) >= 0) {
            return "HIGH_SAVINGS";
        }
        if (monthlySavings.compareTo(new BigDecimal("50")) < 0) {
            return "ALREADY_EFFICIENT";
        }
        return "STANDARD";
    }

    private String buildReasonSummary(
            CatalogModel current, CatalogModel recommended, String taskType, String qualityReq,
            BigDecimal downgrade, BigDecimal caching, BigDecimal batch, BigDecimal routing
    ) {
        BigDecimal threshold = new BigDecimal("0.01");
        if (downgrade.compareTo(threshold) > 0) {
            return "Switching from " + current.getDisplayName() + " to " + recommended.getDisplayName()
                    + " preserves " + qualityReq.toLowerCase().replace('_', ' ') + " quality for "
                    + taskType.toLowerCase().replace('_', ' ') + " while lowering base token rates.";
        }
        if (caching.add(batch).add(routing).compareTo(threshold) > 0) {
            return current.getDisplayName()
                    + " is already cost-competitive for your quality requirement; savings come from prompt caching, batch scheduling, and routing.";
        }
        return current.getDisplayName()
                + " is already well-matched to this workload; only the 20% committed capacity assumption reduces spend further.";
    }
}
