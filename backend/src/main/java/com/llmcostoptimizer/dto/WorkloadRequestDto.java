package com.llmcostoptimizer.dto;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class WorkloadRequestDto {

    @NotBlank(message = "Workload name is required.")
    @Size(min = 2, max = 160, message = "Workload name must be between 2 and 160 characters.")
    private String name;

    @NotBlank(message = "Provider is required.")
    @Size(max = 60, message = "Provider must not exceed 60 characters.")
    private String provider;

    @NotBlank(message = "Model ID is required.")
    @Size(max = 120, message = "Model ID must not exceed 120 characters.")
    private String modelId;

    @NotNull(message = "Monthly requests count is required.")
    @Min(value = 1, message = "Monthly requests must be at least 1.")
    @Max(value = 1_000_000_000L, message = "Monthly requests must not exceed 1,000,000,000.")
    private Long requestsPerMonth;

    @NotNull(message = "Average input tokens is required.")
    @Min(value = 1, message = "Average input tokens must be at least 1.")
    @Max(value = 2_000_000, message = "Average input tokens must not exceed 2,000,000.")
    private Integer avgInputTokens;

    @NotNull(message = "Average output tokens is required.")
    @Min(value = 1, message = "Average output tokens must be at least 1.")
    @Max(value = 500_000, message = "Average output tokens must not exceed 500,000.")
    private Integer avgOutputTokens;

    @NotBlank(message = "Task type is required.")
    @Pattern(
            regexp = "CHAT|CLASSIFICATION|SUMMARIZATION|CODE_GENERATION|RAG_QA|AGENTIC",
            message = "Task type must be CHAT, CLASSIFICATION, SUMMARIZATION, CODE_GENERATION, RAG_QA, or AGENTIC."
    )
    private String taskType;

    @NotBlank(message = "Quality requirement is required.")
    @Pattern(
            regexp = "FRONTIER|GOOD_ENOUGH|CHEAPEST",
            message = "Quality requirement must be FRONTIER, GOOD_ENOUGH, or CHEAPEST."
    )
    private String qualityRequirement;

    @NotNull(message = "Repeated prompt prefix percentage is required.")
    @Min(value = 0, message = "Repeated prompt prefix percentage must be between 0 and 100.")
    @Max(value = 100, message = "Repeated prompt prefix percentage must be between 0 and 100.")
    private Integer repeatedPrefixPct;

    @NotNull(message = "Batch eligible percentage is required.")
    @Min(value = 0, message = "Batch eligible percentage must be between 0 and 100.")
    @Max(value = 100, message = "Batch eligible percentage must be between 0 and 100.")
    private Integer batchEligiblePct;

    @Pattern(
            regexp = "MANUAL|AI_INTAKE",
            message = "Intake source must be MANUAL or AI_INTAKE."
    )
    @Builder.Default
    private String intakeSource = "MANUAL";
}
