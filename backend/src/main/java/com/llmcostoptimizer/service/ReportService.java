package com.llmcostoptimizer.service;

import com.llmcostoptimizer.dto.OptimizationReportResponseDto;
import com.llmcostoptimizer.dto.OptimizationReportResponseDto.WorkloadBreakdownDto;
import com.llmcostoptimizer.dto.OptimizeRequestDto;
import com.llmcostoptimizer.entity.OptimizationReport;
import com.llmcostoptimizer.entity.ReportWorkload;
import com.llmcostoptimizer.exception.ResourceNotFoundException;
import com.llmcostoptimizer.optimizer.CommittedCapacityCalculator;
import com.llmcostoptimizer.repository.OptimizationReportRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.MathContext;
import java.math.RoundingMode;
import java.security.SecureRandom;
import java.util.Base64;
import java.util.List;

@Service
@RequiredArgsConstructor
@Transactional
public class ReportService {

    private static final BigDecimal ONE_HUNDRED = new BigDecimal("100");
    private static final SecureRandom RANDOM = new SecureRandom();

    private final OptimizationService optimizationService;
    private final OptimizationReportRepository reportRepository;

    public OptimizationReportResponseDto generateAndPersistReport(OptimizeRequestDto request) {
        OptimizationReportResponseDto calculated = optimizationService.calculateOptimization(
                request.getTitle(),
                request.getWorkloads()
        );

        String shareToken = generateShareToken();
        OptimizationReport entity = OptimizationReport.builder()
                .shareToken(shareToken)
                .title(calculated.getTitle())
                .currentMonthlyUsd(calculated.getCurrentMonthlyUsd())
                .optimizedMonthlyUsd(calculated.getOptimizedMonthlyUsd())
                .monthlySavingsUsd(calculated.getMonthlySavingsUsd())
                .annualSavingsUsd(calculated.getAnnualSavingsUsd())
                .downgradeSavingsUsd(calculated.getDowngradeSavingsUsd())
                .cachingSavingsUsd(calculated.getCachingSavingsUsd())
                .batchSavingsUsd(calculated.getBatchSavingsUsd())
                .routingSavingsUsd(calculated.getRoutingSavingsUsd())
                .committedSavingsUsd(calculated.getCommittedSavingsUsd())
                .tierClassification(calculated.getTierClassification())
                .isPublic(true)
                .build();

        for (WorkloadBreakdownDto line : calculated.getWorkloads()) {
            ReportWorkload child = ReportWorkload.builder()
                    .report(entity)
                    .workloadName(line.getWorkloadName())
                    .currentProvider(line.getCurrentProvider())
                    .currentModelId(line.getCurrentModelId())
                    .recommendedProvider(line.getRecommendedProvider())
                    .recommendedModelId(line.getRecommendedModelId())
                    .requestsPerMonth(line.getRequestsPerMonth())
                    .avgInputTokens(line.getAvgInputTokens())
                    .avgOutputTokens(line.getAvgOutputTokens())
                    .taskType(line.getTaskType())
                    .qualityRequirement(line.getQualityRequirement())
                    .currentMonthlyUsd(line.getCurrentMonthlyUsd())
                    .optimizedMonthlyUsd(line.getOptimizedMonthlyUsd())
                    .downgradeSavingsUsd(line.getDowngradeSavingsUsd())
                    .cachingSavingsUsd(line.getCachingSavingsUsd())
                    .batchSavingsUsd(line.getBatchSavingsUsd())
                    .routingSavingsUsd(line.getRoutingSavingsUsd())
                    .committedSavingsUsd(line.getCommittedSavingsUsd())
                    .rationale(line.getReasonSummary())
                    .build();
            entity.getWorkloads().add(child);
        }

        OptimizationReport saved = reportRepository.save(entity);

        return OptimizationReportResponseDto.builder()
                .reportId(saved.getId())
                .shareToken(saved.getShareToken())
                .title(saved.getTitle())
                .createdAt(saved.getCreatedAt())
                .currentMonthlyUsd(calculated.getCurrentMonthlyUsd())
                .selfServeMonthlyUsd(calculated.getSelfServeMonthlyUsd())
                .optimizedMonthlyUsd(calculated.getOptimizedMonthlyUsd())
                .selfServeMonthlySavingsUsd(calculated.getSelfServeMonthlySavingsUsd())
                .committedMonthlySavingsUsd(calculated.getCommittedMonthlySavingsUsd())
                .monthlySavingsUsd(calculated.getMonthlySavingsUsd())
                .annualSavingsUsd(calculated.getAnnualSavingsUsd())
                .savingsPct(calculated.getSavingsPct())
                .downgradeSavingsUsd(calculated.getDowngradeSavingsUsd())
                .cachingSavingsUsd(calculated.getCachingSavingsUsd())
                .batchSavingsUsd(calculated.getBatchSavingsUsd())
                .routingSavingsUsd(calculated.getRoutingSavingsUsd())
                .committedSavingsUsd(calculated.getCommittedSavingsUsd())
                .committedAssumptionLabel(calculated.getCommittedAssumptionLabel())
                .tierClassification(calculated.getTierClassification())
                .workloads(calculated.getWorkloads())
                .build();
    }

    @Transactional(readOnly = true)
    public OptimizationReportResponseDto getPublicReportByShareToken(String shareToken) {
        OptimizationReport report = reportRepository.findByShareTokenAndIsPublicTrue(shareToken)
                .orElseThrow(() -> new ResourceNotFoundException("Public optimization report not found."));

        // Strictly map sanitized report & workload fields; never read or expose Lead email/company info
        BigDecimal selfServeSavings = report.getMonthlySavingsUsd()
                .subtract(report.getCommittedSavingsUsd(), MathContext.DECIMAL64)
                .max(BigDecimal.ZERO);
        BigDecimal selfServeMonthly = report.getCurrentMonthlyUsd()
                .subtract(selfServeSavings, MathContext.DECIMAL64)
                .max(BigDecimal.ZERO);
        BigDecimal savingsPct = report.getCurrentMonthlyUsd().compareTo(BigDecimal.ZERO) > 0
                ? report.getMonthlySavingsUsd()
                        .divide(report.getCurrentMonthlyUsd(), MathContext.DECIMAL64)
                        .multiply(ONE_HUNDRED, MathContext.DECIMAL64)
                        .setScale(1, RoundingMode.HALF_UP)
                : BigDecimal.ZERO;

        List<WorkloadBreakdownDto> workloads = report.getWorkloads().stream()
                .map(w -> WorkloadBreakdownDto.builder()
                        .workloadName(w.getWorkloadName())
                        .currentProvider(w.getCurrentProvider())
                        .currentModelId(w.getCurrentModelId())
                        .currentModelName(w.getCurrentModelId())
                        .recommendedProvider(w.getRecommendedProvider())
                        .recommendedModelId(w.getRecommendedModelId())
                        .recommendedModelName(w.getRecommendedModelId())
                        .requestsPerMonth(w.getRequestsPerMonth())
                        .avgInputTokens(w.getAvgInputTokens())
                        .avgOutputTokens(w.getAvgOutputTokens())
                        .taskType(w.getTaskType())
                        .qualityRequirement(w.getQualityRequirement())
                        .currentMonthlyUsd(w.getCurrentMonthlyUsd())
                        .optimizedMonthlyUsd(w.getOptimizedMonthlyUsd())
                        .downgradeSavingsUsd(w.getDowngradeSavingsUsd())
                        .cachingSavingsUsd(w.getCachingSavingsUsd())
                        .batchSavingsUsd(w.getBatchSavingsUsd())
                        .routingSavingsUsd(w.getRoutingSavingsUsd())
                        .committedSavingsUsd(w.getCommittedSavingsUsd())
                        .reasonSummary(w.getRationale())
                        .topThreeOptions(List.of())
                        .build())
                .toList();

        return OptimizationReportResponseDto.builder()
                .reportId(report.getId())
                .shareToken(report.getShareToken())
                .title(report.getTitle())
                .createdAt(report.getCreatedAt())
                .currentMonthlyUsd(report.getCurrentMonthlyUsd())
                .selfServeMonthlyUsd(selfServeMonthly)
                .optimizedMonthlyUsd(report.getOptimizedMonthlyUsd())
                .selfServeMonthlySavingsUsd(selfServeSavings)
                .committedMonthlySavingsUsd(report.getCommittedSavingsUsd())
                .monthlySavingsUsd(report.getMonthlySavingsUsd())
                .annualSavingsUsd(report.getAnnualSavingsUsd())
                .savingsPct(savingsPct)
                .downgradeSavingsUsd(report.getDowngradeSavingsUsd())
                .cachingSavingsUsd(report.getCachingSavingsUsd())
                .batchSavingsUsd(report.getBatchSavingsUsd())
                .routingSavingsUsd(report.getRoutingSavingsUsd())
                .committedSavingsUsd(report.getCommittedSavingsUsd())
                .committedAssumptionLabel(CommittedCapacityCalculator.ASSUMPTION_LABEL)
                .tierClassification(report.getTierClassification())
                .workloads(workloads)
                .build();
    }

    private String generateShareToken() {
        byte[] bytes = new byte[12];
        RANDOM.nextBytes(bytes);
        return Base64.getUrlEncoder().withoutPadding().encodeToString(bytes);
    }
}
