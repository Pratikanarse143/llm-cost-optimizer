package com.llmcostoptimizer.dto;

import lombok.Builder;
import lombok.Value;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;
import java.util.UUID;

@Value
@Builder
public class OptimizationReportResponseDto {
    UUID reportId;
    String shareToken;
    String title;
    Instant createdAt;
    BigDecimal currentMonthlyUsd;
    BigDecimal selfServeMonthlyUsd;
    BigDecimal optimizedMonthlyUsd;
    BigDecimal selfServeMonthlySavingsUsd;
    BigDecimal committedMonthlySavingsUsd;
    BigDecimal monthlySavingsUsd;
    BigDecimal annualSavingsUsd;
    BigDecimal savingsPct;
    BigDecimal downgradeSavingsUsd;
    BigDecimal cachingSavingsUsd;
    BigDecimal batchSavingsUsd;
    BigDecimal routingSavingsUsd;
    BigDecimal committedSavingsUsd;
    String committedAssumptionLabel;
    String tierClassification;
    List<WorkloadBreakdownDto> workloads;

    @Value
    @Builder
    public static class WorkloadBreakdownDto {
        String workloadName;
        String currentProvider;
        String currentModelId;
        String currentModelName;
        String recommendedProvider;
        String recommendedModelId;
        String recommendedModelName;
        String routingTargetModelId;
        String routingTargetModelName;
        int routingSplitPct;
        String routingReason;
        long requestsPerMonth;
        int avgInputTokens;
        int avgOutputTokens;
        String taskType;
        String qualityRequirement;
        BigDecimal currentMonthlyUsd;
        BigDecimal postDowngradeUsd;
        BigDecimal postCachingUsd;
        BigDecimal postBatchUsd;
        BigDecimal postRoutingUsd;
        BigDecimal optimizedMonthlyUsd;
        BigDecimal downgradeSavingsUsd;
        BigDecimal cachingSavingsUsd;
        String cachingNote;
        BigDecimal batchSavingsUsd;
        String batchNote;
        BigDecimal routingSavingsUsd;
        BigDecimal committedSavingsUsd;
        String reasonSummary;
        List<AlternativeModelDto> topThreeOptions;
    }

    @Value
    @Builder
    public static class AlternativeModelDto {
        String modelId;
        String modelName;
        String provider;
        String tier;
        String capabilityForTask;
        BigDecimal rawMonthlyCostUsd;
        BigDecimal savingsVsCurrentUsd;
        String tradeOffNote;
    }
}
