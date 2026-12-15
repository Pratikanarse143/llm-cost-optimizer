package com.llmcostoptimizer.repository;

import com.llmcostoptimizer.entity.OptimizationReport;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;
import java.util.UUID;

public interface OptimizationReportRepository extends JpaRepository<OptimizationReport, UUID> {

    Optional<OptimizationReport> findByShareTokenAndIsPublicTrue(String shareToken);

    Optional<OptimizationReport> findByShareToken(String shareToken);
}
