package com.llmcostoptimizer.controller;

import com.llmcostoptimizer.dto.EmailReportRequestDto;
import com.llmcostoptimizer.dto.EmailReportResponseDto;
import com.llmcostoptimizer.dto.OptimizationReportResponseDto;
import com.llmcostoptimizer.service.LeadService;
import com.llmcostoptimizer.service.ReportService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/reports")
public class ReportController {

    private final ReportService reportService;
    private final LeadService leadService;

    public ReportController(ReportService reportService, LeadService leadService) {
        this.reportService = reportService;
        this.leadService = leadService;
    }

    @GetMapping("/{shareToken}")
    public ResponseEntity<OptimizationReportResponseDto> getPublicReport(
            @PathVariable String shareToken
    ) {
        return ResponseEntity.ok(reportService.getPublicReportByShareToken(shareToken));
    }

    @PostMapping("/{shareToken}/email")
    public ResponseEntity<EmailReportResponseDto> emailReport(
            @PathVariable String shareToken,
            @Valid @RequestBody EmailReportRequestDto request
    ) {
        return ResponseEntity.ok(leadService.saveLeadAndSendReport(shareToken, request));
    }
}
