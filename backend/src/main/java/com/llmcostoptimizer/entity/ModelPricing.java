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

import java.math.BigDecimal;
import java.util.UUID;

@Entity
@Table(name = "model_pricing")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ModelPricing extends BaseAuditEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @Column(nullable = false, length = 60)
    private String provider;

    @Column(name = "model_id", nullable = false, unique = true, length = 120)
    private String modelId;

    @Column(name = "display_name", nullable = false, length = 150)
    private String displayName;

    @Column(nullable = false, length = 30)
    private String tier;

    @Column(name = "input_price_per_million", nullable = false, precision = 12, scale = 6)
    private BigDecimal inputPricePerMillion;

    @Column(name = "output_price_per_million", nullable = false, precision = 12, scale = 6)
    private BigDecimal outputPricePerMillion;

    @Column(name = "cache_write_per_million", precision = 12, scale = 6)
    private BigDecimal cacheWritePerMillion;

    @Column(name = "cache_read_per_million", precision = 12, scale = 6)
    private BigDecimal cacheReadPerMillion;

    @Column(name = "batch_discount_pct", nullable = false, precision = 5, scale = 2)
    private BigDecimal batchDiscountPct;

    @Column(name = "min_cache_tokens", nullable = false)
    private Integer minCacheTokens;

    @Column(name = "supports_caching", nullable = false)
    private Boolean supportsCaching;

    @Column(name = "supports_batch", nullable = false)
    private Boolean supportsBatch;

    @Column(name = "source_url", nullable = false, length = 500)
    private String sourceUrl;

    @Column(nullable = false)
    private Boolean active;
}
