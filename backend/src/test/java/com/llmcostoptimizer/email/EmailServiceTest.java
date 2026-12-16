package com.llmcostoptimizer.email;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.llmcostoptimizer.dto.OptimizationReportResponseDto;
import org.junit.jupiter.api.Test;

import java.math.BigDecimal;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.doReturn;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.verifyNoInteractions;

class EmailServiceTest {

    @Test
    void doesNotCallResendWhenApiKeyIsMissing() {
        HttpClient httpClient = mock(HttpClient.class);
        EmailService emailService = new EmailService(new ObjectMapper(), "", "reports@example.com", httpClient);

        assertFalse(emailService.sendReportEmail("person@example.com", null, "https://example.com/report"));
        verifyNoInteractions(httpClient);
    }

    @Test
    @SuppressWarnings("unchecked")
    void sendsUsingResendAndAcceptsSuccessfulResponses() throws Exception {
        HttpClient httpClient = mock(HttpClient.class);
        HttpResponse<String> response = mock(HttpResponse.class);
        doReturn(response).when(httpClient).send(any(HttpRequest.class), any(HttpResponse.BodyHandler.class));
        doReturn(200).when(response).statusCode();

        EmailService emailService = new EmailService(
                new ObjectMapper(),
                "test-api-key",
                "onboarding@resend.dev",
                httpClient
        );
        OptimizationReportResponseDto report = sampleReport();

        assertTrue(emailService.sendReportEmail("person@example.com", report, "https://example.com/report"));

        var requestCaptor = org.mockito.ArgumentCaptor.forClass(HttpRequest.class);
        verify(httpClient).send(requestCaptor.capture(), any(HttpResponse.BodyHandler.class));
        HttpRequest request = requestCaptor.getValue();
        assertEquals(URI.create("https://api.resend.com/emails"), request.uri());
        assertEquals("POST", request.method());
        assertEquals("Bearer test-api-key", request.headers().firstValue("Authorization").orElseThrow());
    }

    @Test
    @SuppressWarnings("unchecked")
    void reportsRejectedResendResponsesAsUnsent() throws Exception {
        HttpClient httpClient = mock(HttpClient.class);
        HttpResponse<String> response = mock(HttpResponse.class);
        doReturn(response).when(httpClient).send(any(HttpRequest.class), any(HttpResponse.BodyHandler.class));
        doReturn(400).when(response).statusCode();

        EmailService emailService = new EmailService(
                new ObjectMapper(),
                "test-api-key",
                "onboarding@resend.dev",
                httpClient
        );

        assertFalse(emailService.sendReportEmail(
                "person@example.com",
                sampleReport(),
                "https://example.com/report"
        ));
    }

    private OptimizationReportResponseDto sampleReport() {
        return OptimizationReportResponseDto.builder()
                .monthlySavingsUsd(new BigDecimal("100.00"))
                .savingsPct(new BigDecimal("20.00"))
                .currentMonthlyUsd(new BigDecimal("500.00"))
                .optimizedMonthlyUsd(new BigDecimal("400.00"))
                .annualSavingsUsd(new BigDecimal("1200.00"))
                .build();
    }
}
