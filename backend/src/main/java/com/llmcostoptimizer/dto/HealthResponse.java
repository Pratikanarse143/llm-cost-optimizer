package com.llmcostoptimizer.dto;

import lombok.Builder;
import lombok.Value;

import java.time.Instant;
import java.util.Map;

@Value
@Builder
public class HealthResponse {
    String status;
    String service;
    String version;
    String phase;
    Instant timestamp;
    Map<String, String> capabilities;
}
