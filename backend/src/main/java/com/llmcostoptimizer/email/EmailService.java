package com.llmcostoptimizer.email;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.llmcostoptimizer.dto.OptimizationReportResponseDto;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.io.IOException;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.Duration;
import java.util.List;
import java.util.Map;

@Slf4j
@Service
public class EmailService {

    private static final URI RESEND_API_URI = URI.create("https://api.resend.com/emails");

    private final ObjectMapper objectMapper;
    private final String resendApiKey;
    private final String fromEmail;
    private final HttpClient httpClient;

    @Autowired
    public EmailService(
            ObjectMapper objectMapper,
            @Value("${RESEND_API_KEY:}") String resendApiKey,
            @Value("${RESEND_FROM_EMAIL:onboarding@resend.dev}") String fromEmail
    ) {
        this(objectMapper, resendApiKey, fromEmail, HttpClient.newBuilder()
                .connectTimeout(Duration.ofSeconds(6))
                .build());
    }

    EmailService(
            ObjectMapper objectMapper,
            String resendApiKey,
            String fromEmail,
            HttpClient httpClient
    ) {
        this.objectMapper = objectMapper;
        this.resendApiKey = resendApiKey != null ? resendApiKey.trim() : "";
        this.fromEmail = fromEmail != null ? fromEmail.trim() : "";
        this.httpClient = httpClient;
    }

    public boolean sendReportEmail(
            String recipientEmail,
            OptimizationReportResponseDto report,
            String publicUrl
    ) {
        if (resendApiKey.isEmpty()) {
            log.warn("RESEND_API_KEY is not configured; report email was not sent.");
            return false;
        }

        String subject = String.format(
                "Your LLM Cost Audit: Save $%s/mo (%s%%)",
                report.getMonthlySavingsUsd(),
                report.getSavingsPct()
        );

        String html = """
                <div style="font-family:system-ui,-apple-system,sans-serif;max-width:600px;margin:0 auto;color:#0f172a;">
                  <h2>LLM Cost Optimizer &mdash; Audit Summary</h2>
                  <p><strong>Current Monthly Spend:</strong> $%s/mo</p>
                  <p><strong>Optimized Monthly Spend:</strong> $%s/mo</p>
                  <p><strong>Projected Annual Savings:</strong> $%s/yr (%s%%)</p>
                  <p>View or share your public financial report (private contact details excluded):</p>
                  <p><a href="%s">%s</a></p>
                </div>
                """.formatted(
                report.getCurrentMonthlyUsd(),
                report.getOptimizedMonthlyUsd(),
                report.getAnnualSavingsUsd(),
                report.getSavingsPct(),
                publicUrl,
                publicUrl
        );

        Map<String, Object> payload = Map.of(
                "from", fromEmail,
                "to", List.of(recipientEmail),
                "subject", subject,
                "html", html
        );

        try {
            HttpRequest request = HttpRequest.newBuilder()
                    .uri(RESEND_API_URI)
                    .timeout(Duration.ofSeconds(10))
                    .header("Authorization", "Bearer " + resendApiKey)
                    .header("Content-Type", "application/json")
                    .POST(HttpRequest.BodyPublishers.ofString(objectMapper.writeValueAsString(payload)))
                    .build();

            HttpResponse<String> response = httpClient.send(request, HttpResponse.BodyHandlers.ofString());
            if (response.statusCode() < 200 || response.statusCode() >= 300) {
                log.warn("Resend rejected report email with HTTP status {}.", response.statusCode());
                return false;
            }
            return true;
        } catch (InterruptedException ex) {
            Thread.currentThread().interrupt();
            log.warn("Resend report email request was interrupted.");
            return false;
        } catch (IOException ex) {
            log.warn("Failed to deliver report email via Resend: {}", ex.getMessage());
            return false;
        }
    }
}
