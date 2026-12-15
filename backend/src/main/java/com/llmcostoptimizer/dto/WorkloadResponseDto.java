package com.llmcostoptimizer.dto;

import lombok.Builder;
import lombok.Value;

import java.time.Instant;
import java.util.UUID;

@Value
@Builder
public class WorkloadResponseDto {
    UUID id;
    String name;
    String provider;
    String modelId;
    Long requestsPerMonth;
    Integer avgInputTokens;
    Integer avgOutputTokens;
    String taskType;
    String qualityRequirement;
    Integer repeatedPrefixPct;
    Integer batchEligiblePct;
    String intakeSource;
    Instant createdAt;
    Instant updatedAt;
}
