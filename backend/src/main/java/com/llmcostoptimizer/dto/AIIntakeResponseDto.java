package com.llmcostoptimizer.dto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.ArrayList;
import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AIIntakeResponseDto {

    @NotEmpty(message = "At least one workload must be extracted.")
    @Size(max = 10, message = "Maximum 10 extracted workloads supported per request.")
    @Valid
    private List<ExtractedWorkloadDto> workloads;

    @Builder.Default
    private boolean requiresUserConfirmation = true;

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class ExtractedWorkloadDto {

        @NotBlank(message = "Workload name is required.")
        @Size(min = 2, max = 160)
        private String name;

        @NotBlank(message = "Provider is required.")
        private String provider;

        @NotBlank(message = "Model ID is required.")
        private String modelId;

        @NotNull
        @Min(1)
        @Max(1_000_000_000L)
        private Long requestsPerMonth;

        @NotNull
        @Min(1)
        @Max(2_000_000)
        private Integer avgInputTokens;

        @NotNull
        @Min(1)
        @Max(500_000)
        private Integer avgOutputTokens;

        @NotBlank
        @Pattern(regexp = "CHAT|CLASSIFICATION|SUMMARIZATION|CODE_GENERATION|RAG_QA|AGENTIC")
        private String taskType;

        @NotBlank
        @Pattern(regexp = "FRONTIER|GOOD_ENOUGH|CHEAPEST")
        private String qualityRequirement;

        @NotNull
        @Min(0)
        @Max(100)
        private Integer repeatedPrefixPct;

        @NotNull
        @Min(0)
        @Max(100)
        private Integer batchEligiblePct;

        @Builder.Default
        private List<String> inferredFields = new ArrayList<>();

        private String inferenceNote;
    }
}
