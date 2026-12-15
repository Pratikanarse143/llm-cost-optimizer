package com.llmcostoptimizer.controller;

import com.llmcostoptimizer.dto.WorkloadRequestDto;
import com.llmcostoptimizer.dto.WorkloadResponseDto;
import com.llmcostoptimizer.service.WorkloadService;
import jakarta.validation.Valid;
import java.util.List;
import java.util.UUID;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/workloads")
public class WorkloadController {

    private final WorkloadService workloadService;

    public WorkloadController(WorkloadService workloadService) {
        this.workloadService = workloadService;
    }

    @GetMapping
    public ResponseEntity<List<WorkloadResponseDto>> listAll() {
        return ResponseEntity.ok(workloadService.listWorkloads());
    }

    @GetMapping("/{id}")
    public ResponseEntity<WorkloadResponseDto> getOne(@PathVariable UUID id) {
        return ResponseEntity.ok(workloadService.getWorkload(id));
    }

    @PostMapping
    public ResponseEntity<WorkloadResponseDto> create(@Valid @RequestBody WorkloadRequestDto payload) {
        WorkloadResponseDto created = workloadService.createWorkload(payload);
        return ResponseEntity.status(HttpStatus.CREATED).body(created);
    }

    @PutMapping("/{id}")
    public ResponseEntity<WorkloadResponseDto> update(
            @PathVariable UUID id,
            @Valid @RequestBody WorkloadRequestDto payload
    ) {
        return ResponseEntity.ok(workloadService.updateWorkload(id, payload));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> remove(@PathVariable UUID id) {
        workloadService.deleteWorkload(id);
        return ResponseEntity.noContent().build();
    }
}
