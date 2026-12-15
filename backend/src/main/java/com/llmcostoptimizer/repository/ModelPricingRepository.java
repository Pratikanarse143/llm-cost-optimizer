package com.llmcostoptimizer.repository;

import com.llmcostoptimizer.entity.ModelPricing;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface ModelPricingRepository extends JpaRepository<ModelPricing, UUID> {

    Optional<ModelPricing> findByModelIdIgnoreCase(String modelId);

    List<ModelPricing> findAllByActiveTrueOrderByProviderAscInputPricePerMillionAsc();

    List<ModelPricing> findAllByProviderIgnoreCaseAndActiveTrue(String provider);
}
