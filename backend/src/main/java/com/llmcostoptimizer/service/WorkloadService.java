package com.llmcostoptimizer.service;

import com.llmcostoptimizer.dto.WorkloadRequestDto;
import com.llmcostoptimizer.dto.WorkloadResponseDto;
import com.llmcostoptimizer.entity.Workload;
import com.llmcostoptimizer.exception.ResourceNotFoundException;
import com.llmcostoptimizer.repository.WorkloadRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
@Transactional
public class WorkloadService {

    private final WorkloadRepository workloadRepository;

    @Transactional(readOnly = true)
    public List<WorkloadResponseDto> listWorkloads() {
        return workloadRepository.findAllByOrderByCreatedAtDesc()
                .stream()
                .map(this::toDto)
                .toList();
    }

    @Transactional(readOnly = true)
    public WorkloadResponseDto getWorkload(UUID id) {
        Workload workload = workloadRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Workload not found with id: " + id));
        return toDto(workload);
    }

    public WorkloadResponseDto createWorkload(WorkloadRequestDto request) {
        Workload entity = Workload.builder()
                .name(request.getName().trim())
                .provider(request.getProvider().trim())
                .modelId(request.getModelId().trim())
                .requestsPerMonth(request.getRequestsPerMonth())
                .avgInputTokens(request.getAvgInputTokens())
                .avgOutputTokens(request.getAvgOutputTokens())
                .taskType(request.getTaskType())
                .qualityRequirement(request.getQualityRequirement())
                .repeatedPrefixPct(request.getRepeatedPrefixPct())
                .batchEligiblePct(request.getBatchEligiblePct())
                .intakeSource(request.getIntakeSource() != null ? request.getIntakeSource() : "MANUAL")
                .build();

        return toDto(workloadRepository.save(entity));
    }

    public WorkloadResponseDto updateWorkload(UUID id, WorkloadRequestDto request) {
        Workload entity = workloadRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Workload not found with id: " + id));

        entity.setName(request.getName().trim());
        entity.setProvider(request.getProvider().trim());
        entity.setModelId(request.getModelId().trim());
        entity.setRequestsPerMonth(request.getRequestsPerMonth());
        entity.setAvgInputTokens(request.getAvgInputTokens());
        entity.setAvgOutputTokens(request.getAvgOutputTokens());
        entity.setTaskType(request.getTaskType());
        entity.setQualityRequirement(request.getQualityRequirement());
        entity.setRepeatedPrefixPct(request.getRepeatedPrefixPct());
        entity.setBatchEligiblePct(request.getBatchEligiblePct());
        if (request.getIntakeSource() != null) {
            entity.setIntakeSource(request.getIntakeSource());
        }

        return toDto(workloadRepository.save(entity));
    }

    public void deleteWorkload(UUID id) {
        if (!workloadRepository.existsById(id)) {
            throw new ResourceNotFoundException("Workload not found with id: " + id);
        }
        workloadRepository.deleteById(id);
    }

    private WorkloadResponseDto toDto(Workload entity) {
        return WorkloadResponseDto.builder()
                .id(entity.getId())
                .name(entity.getName())
                .provider(entity.getProvider())
                .modelId(entity.getModelId())
                .requestsPerMonth(entity.getRequestsPerMonth())
                .avgInputTokens(entity.getAvgInputTokens())
                .avgOutputTokens(entity.getAvgOutputTokens())
                .taskType(entity.getTaskType())
                .qualityRequirement(entity.getQualityRequirement())
                .repeatedPrefixPct(entity.getRepeatedPrefixPct())
                .batchEligiblePct(entity.getBatchEligiblePct())
                .intakeSource(entity.getIntakeSource())
                .createdAt(entity.getCreatedAt())
                .updatedAt(entity.getUpdatedAt())
                .build();
    }
}
