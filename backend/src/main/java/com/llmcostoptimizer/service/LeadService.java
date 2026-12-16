package com.llmcostoptimizer.service;

import com.llmcostoptimizer.dto.EmailReportRequestDto;
import com.llmcostoptimizer.dto.EmailReportResponseDto;
import com.llmcostoptimizer.dto.OptimizationReportResponseDto;
import com.llmcostoptimizer.email.EmailService;
import com.llmcostoptimizer.entity.Lead;
import com.llmcostoptimizer.entity.OptimizationReport;
import com.llmcostoptimizer.exception.ResourceNotFoundException;
import com.llmcostoptimizer.repository.LeadRepository;
import com.llmcostoptimizer.repository.OptimizationReportRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;

@Service
@RequiredArgsConstructor
@Transactional
public class LeadService {

    private final OptimizationReportRepository reportRepository;
    private final LeadRepository leadRepository;
    private final ReportService reportService;
    private final EmailService emailService;

    @Value("${APP_URL:http://localhost:3000}")
    private String appUrl;

    public EmailReportResponseDto saveLeadAndSendReport(String shareToken, EmailReportRequestDto request) {
        OptimizationReport reportEntity = reportRepository.findByShareToken(shareToken)
                .orElseThrow(() -> new ResourceNotFoundException("Optimization report not found."));

        OptimizationReportResponseDto publicReport = reportService.getPublicReportByShareToken(shareToken);
        String baseUrl = appUrl != null && appUrl.endsWith("/")
                ? appUrl.substring(0, appUrl.length() - 1)
                : (appUrl != null ? appUrl : "http://localhost:3000");
        String publicUrl = baseUrl + "/reports/" + shareToken;

        boolean sent = emailService.sendReportEmail(request.getEmail().trim(), publicReport, publicUrl);

        Lead lead = Lead.builder()
                .report(reportEntity)
                .email(request.getEmail().trim().toLowerCase())
                .companyName(request.getCompanyName() != null ? request.getCompanyName().trim() : null)
                .emailSent(sent)
                .emailSentAt(sent ? Instant.now() : null)
                .build();
        leadRepository.save(lead);

        String message = sent
                ? "Optimization report emailed successfully."
                : "Report saved to database, but Resend did not accept the email. Verify RESEND_API_KEY and sender verification, then check backend logs.";

        return EmailReportResponseDto.builder()
                .sent(sent)
                .shareToken(shareToken)
                .publicUrl(publicUrl)
                .message(message)
                .build();
    }
}
