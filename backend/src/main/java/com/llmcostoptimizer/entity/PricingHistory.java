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
import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "pricing_history")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class PricingHistory extends BaseAuditEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "model_pricing_id", nullable = false)
    private ModelPricing modelPricing;

    @Column(name = "input_price_per_million", nullable = false, precision = 12, scale = 6)
    private BigDecimal inputPricePerMillion;

    @Column(name = "output_price_per_million", nullable = false, precision = 12, scale = 6)
    private BigDecimal outputPricePerMillion;

    @Column(name = "cache_read_per_million", precision = 12, scale = 6)
    private BigDecimal cacheReadPerMillion;

    @Column(name = "effective_from", nullable = false)
    private Instant effectiveFrom;

    @Column(name = "source_note", length = 300)
    private String sourceNote;
}
