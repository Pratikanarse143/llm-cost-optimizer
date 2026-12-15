package com.llmcostoptimizer.dto;

import lombok.Builder;
import lombok.Value;

import java.math.BigDecimal;
import java.util.UUID;

@Value
@Builder
public class ModelPricingDto {
    UUID id;
    String provider;
    String modelId;
    String displayName;
    String tier;
    BigDecimal inputPricePerMillion;
    BigDecimal outputPricePerMillion;
    BigDecimal cacheWritePerMillion;
    BigDecimal cacheReadPerMillion;
    BigDecimal batchDiscountPct;
    Integer minCacheTokens;
    Boolean supportsCaching;
    Boolean supportsBatch;
    String sourceUrl;
}
