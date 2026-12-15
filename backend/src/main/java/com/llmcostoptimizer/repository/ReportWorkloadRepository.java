package com.llmcostoptimizer.repository;

import com.llmcostoptimizer.entity.ReportWorkload;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.UUID;

public interface ReportWorkloadRepository extends JpaRepository<ReportWorkload, UUID> {

    List<ReportWorkload> findAllByReportIdOrderByCreatedAtAsc(UUID reportId);
}
