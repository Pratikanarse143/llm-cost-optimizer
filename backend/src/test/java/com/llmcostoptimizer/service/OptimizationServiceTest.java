package com.llmcostoptimizer.service;

import com.llmcostoptimizer.costengine.CatalogModel;
import com.llmcostoptimizer.costengine.CostCalculationService;
import com.llmcostoptimizer.costengine.ModelSpecCatalog;
import com.llmcostoptimizer.dto.OptimizationReportResponseDto;
import com.llmcostoptimizer.dto.WorkloadRequestDto;
import com.llmcostoptimizer.optimizer.BatchPricingCalculator;
import com.llmcostoptimizer.optimizer.CommittedCapacityCalculator;
import com.llmcostoptimizer.optimizer.IntelligentRoutingCalculator;
import com.llmcostoptimizer.optimizer.PromptCachingCalculator;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import java.math.BigDecimal;
import java.util.List;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;

class OptimizationServiceTest {

    private ModelSpecCatalog catalog;
    private CostCalculationService costService;
    private OptimizationService optimizationService;

    @BeforeEach
    void setUp() {
        catalog = new ModelSpecCatalog();
        costService = new CostCalculationService();
        ModelRecommendationService recommendationService = new ModelRecommendationService(catalog, costService);
        PromptCachingCalculator cachingCalculator = new PromptCachingCalculator();
        BatchPricingCalculator batchCalculator = new BatchPricingCalculator();
        IntelligentRoutingCalculator routingCalculator =
                new IntelligentRoutingCalculator(catalog, costService, recommendationService);
        CommittedCapacityCalculator committedCalculator = new CommittedCapacityCalculator();

        optimizationService = new OptimizationService(
                catalog,
                costService,
                recommendationService,
                cachingCalculator,
                batchCalculator,
                routingCalculator,
                committedCalculator
        );
    }

    @Test
    void computesExactMonthlyBaselineCostFromPublishedRates() {
        CatalogModel gpt4o = catalog.resolveOrDefault("gpt-4o"); // $2.50 in / $10.00 out
        BigDecimal cost = costService.calculateMonthlyCost(gpt4o, 100_000L, 1_000, 500);
        assertEquals(0, new BigDecimal("750.00").compareTo(costService.roundCurrency(cost)));
    }

    @Test
    void preventsDoubleCountingAcrossAllFiveOptimizationLevers() {
        WorkloadRequestDto workload = WorkloadRequestDto.builder()
                .name("Support Bot")
                .provider("openai")
                .modelId("gpt-4o")
                .requestsPerMonth(100_000L)
                .avgInputTokens(3_000)
                .avgOutputTokens(400)
                .taskType("CHAT")
                .qualityRequirement("GOOD_ENOUGH")
                .repeatedPrefixPct(70)
                .batchEligiblePct(50)
                .build();

        OptimizationReportResponseDto report = optimizationService.calculateOptimization("Test Audit", List.of(workload));
        var line = report.getWorkloads().getFirst();

        assertNotEquals("gpt-4o", line.getRecommendedModelId());
        assertTrue(line.getDowngradeSavingsUsd().compareTo(BigDecimal.ZERO) > 0);
        assertTrue(report.getCommittedAssumptionLabel().contains("Assignment Assumption"));

        BigDecimal leverSum = report.getDowngradeSavingsUsd()
                .add(report.getCachingSavingsUsd())
                .add(report.getBatchSavingsUsd())
                .add(report.getRoutingSavingsUsd())
                .add(report.getCommittedSavingsUsd());

        BigDecimal expectedDelta = report.getCurrentMonthlyUsd().subtract(report.getOptimizedMonthlyUsd());
        // Rounding per lever can differ by at most $0.05 across 5 rounded lines
        assertTrue(leverSum.subtract(expectedDelta).abs().compareTo(new BigDecimal("0.05")) <= 0);
    }

    @Test
    void enforcesTaskCapabilitySafetyForAgenticWorkloads() {
        WorkloadRequestDto agentic = WorkloadRequestDto.builder()
                .name("Multi-step Tool Agent")
                .provider("anthropic")
                .modelId("claude-opus-5.5")
                .requestsPerMonth(20_000L)
                .avgInputTokens(2_000)
                .avgOutputTokens(500)
                .taskType("AGENTIC")
                .qualityRequirement("CHEAPEST")
                .repeatedPrefixPct(0)
                .batchEligiblePct(0)
                .build();

        OptimizationReportResponseDto report = optimizationService.calculateOptimization("Agent Audit", List.of(agentic));
        String recommendedId = report.getWorkloads().getFirst().getRecommendedModelId();
        assertNotEquals("llama-3.1-8b-instant", recommendedId);
        assertNotEquals("ministral-8b", recommendedId);
    }
}
