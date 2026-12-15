package com.llmcostoptimizer.repository;

import com.llmcostoptimizer.entity.Lead;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.UUID;

public interface LeadRepository extends JpaRepository<Lead, UUID> {

    List<Lead> findAllByReportId(UUID reportId);
}
