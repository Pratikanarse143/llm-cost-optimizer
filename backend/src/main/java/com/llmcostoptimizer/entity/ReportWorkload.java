package com.llmcostoptimizer.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.math.BigDecimal;
import java.util.UUID;

@Entity
@Table(name = "report_workloads")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ReportWorkload extends BaseAuditEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "report_id", nullable = false)
    private OptimizationReport report;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "workload_id")
    private Workload workload;

    @Column(name = "workload_name", nullable = false, length = 160)
    private String workloadName;

    @Column(name = "current_provider", nullable = false, length = 60)
    private String currentProvider;

    @Column(name = "current_model_id", nullable = false, length = 120)
    private String currentModelId;

    @Column(name = "recommended_provider", nullable = false, length = 60)
    private String recommendedProvider;

    @Column(name = "recommended_model_id", nullable = false, length = 120)
    private String recommendedModelId;

    @Column(name = "requests_per_month", nullable = false)
    private Long requestsPerMonth;

    @Column(name = "avg_input_tokens", nullable = false)
    private Integer avgInputTokens;

    @Column(name = "avg_output_tokens", nullable = false)
    private Integer avgOutputTokens;

    @Column(name = "task_type", nullable = false, length = 40)
    private String taskType;

    @Column(name = "quality_requirement", nullable = false, length = 40)
    private String qualityRequirement;

    @Column(name = "current_monthly_usd", nullable = false, precision = 14, scale = 2)
    private BigDecimal currentMonthlyUsd;

    @Column(name = "optimized_monthly_usd", nullable = false, precision = 14, scale = 2)
    private BigDecimal optimizedMonthlyUsd;

    @Column(name = "downgrade_savings_usd", nullable = false, precision = 14, scale = 2)
    private BigDecimal downgradeSavingsUsd;

    @Column(name = "caching_savings_usd", nullable = false, precision = 14, scale = 2)
    private BigDecimal cachingSavingsUsd;

    @Column(name = "batch_savings_usd", nullable = false, precision = 14, scale = 2)
    private BigDecimal batchSavingsUsd;

    @Column(name = "routing_savings_usd", nullable = false, precision = 14, scale = 2)
    private BigDecimal routingSavingsUsd;

    @Column(name = "committed_savings_usd", nullable = false, precision = 14, scale = 2)
    private BigDecimal committedSavingsUsd;

    @Column(columnDefinition = "TEXT")
    private String rationale;
}
