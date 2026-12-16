package com.llmcostoptimizer.controller;

import com.llmcostoptimizer.dto.OptimizationReportResponseDto;
import com.llmcostoptimizer.dto.OptimizeRequestDto;
import com.llmcostoptimizer.service.ReportService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/optimize")
public class OptimizationController {

    private final ReportService reportService;

    public OptimizationController(ReportService reportService) {
        this.reportService = reportService;
    }

    @PostMapping
    public ResponseEntity<OptimizationReportResponseDto> optimize(
            @Valid @RequestBody OptimizeRequestDto request
    ) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(reportService.generateAndPersistReport(request));
                // System.out.println("Hello world");
    }
}
