package com.llmcostoptimizer.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.util.UUID;

@Entity
@Table(name = "workloads")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Workload extends BaseAuditEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @Column(nullable = false, length = 160)
    private String name;

    @Column(nullable = false, length = 60)
    private String provider;

    @Column(name = "model_id", nullable = false, length = 120)
    private String modelId;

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

    @Column(name = "repeated_prefix_pct", nullable = false)
    private Integer repeatedPrefixPct;

    @Column(name = "batch_eligible_pct", nullable = false)
    private Integer batchEligiblePct;

    @Column(name = "intake_source", nullable = false, length = 30)
    private String intakeSource;
}
