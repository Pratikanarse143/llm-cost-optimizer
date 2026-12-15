package com.llmcostoptimizer.repository;

import com.llmcostoptimizer.entity.Workload;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.UUID;

public interface WorkloadRepository extends JpaRepository<Workload, UUID> {

    List<Workload> findAllByOrderByCreatedAtDesc();
}
