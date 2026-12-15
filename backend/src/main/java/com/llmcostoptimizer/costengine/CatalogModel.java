package com.llmcostoptimizer.costengine;

import lombok.Builder;
import lombok.Value;

import java.math.BigDecimal;
import java.util.Map;

@Value
@Builder
public class CatalogModel {
    String modelId;
    String provider;
    String providerDisplayName;
    String displayName;
    Tier tier;
    BigDecimal inputPer1M;
    BigDecimal outputPer1M;
    boolean supportsCaching;
    BigDecimal cacheReadPer1M;
    BigDecimal cacheWritePer1M;
    int minPrefixTokens;
    int cacheTtlMinutes;
    boolean supportsBatch;
    BigDecimal batchDiscount;
    boolean batchStacksWithCache;
    Map<String, Capability> taskCapabilities;
    String pricingUrl;

    public enum Tier {
        FLAGSHIP, MID_TIER, SMALL
    }

    public enum Capability {
        FRONTIER, STRONG, CAPABLE, UNSUITABLE
    }

    public Capability capabilityFor(String taskType) {
        return taskCapabilities.getOrDefault(taskType, Capability.CAPABLE);
    }
}
