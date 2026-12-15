package com.llmcostoptimizer.entity;

import jakarta.persistence.CascadeType;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.OneToMany;
import jakarta.persistence.Table;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

@Entity
@Table(name = "optimization_reports")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class OptimizationReport extends BaseAuditEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @Column(name = "share_token", nullable = false, unique = true, length = 64)
    private String shareToken;

    @Column(nullable = false, length = 200)
    private String title;

    @Column(name = "current_monthly_usd", nullable = false, precision = 14, scale = 2)
    private BigDecimal currentMonthlyUsd;

    @Column(name = "optimized_monthly_usd", nullable = false, precision = 14, scale = 2)
    private BigDecimal optimizedMonthlyUsd;

    @Column(name = "monthly_savings_usd", nullable = false, precision = 14, scale = 2)
    private BigDecimal monthlySavingsUsd;

    @Column(name = "annual_savings_usd", nullable = false, precision = 14, scale = 2)
    private BigDecimal annualSavingsUsd;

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

    @Column(name = "tier_classification", nullable = false, length = 40)
    private String tierClassification;

    @Column(name = "is_public", nullable = false)
    private Boolean isPublic;

    @Builder.Default
    @OneToMany(mappedBy = "report", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<ReportWorkload> workloads = new ArrayList<>();
}
