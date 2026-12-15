package com.llmcostoptimizer.repository;

import com.llmcostoptimizer.entity.PricingHistory;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.UUID;

public interface PricingHistoryRepository extends JpaRepository<PricingHistory, UUID> {

    List<PricingHistory> findAllByModelPricingIdOrderByEffectiveFromDesc(UUID modelPricingId);
}
