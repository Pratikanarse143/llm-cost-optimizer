package com.llmcostoptimizer.controller;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.llmcostoptimizer.config.CorsConfig;
import com.llmcostoptimizer.dto.AIIntakeRequestDto;
import com.llmcostoptimizer.dto.AIIntakeResponseDto;
import com.llmcostoptimizer.dto.AIIntakeResponseDto.ExtractedWorkloadDto;
import com.llmcostoptimizer.exception.AIIntakeException;
import com.llmcostoptimizer.exception.GlobalExceptionHandler;
import com.llmcostoptimizer.security.SecurityConfig;
import com.llmcostoptimizer.service.AIIntakeService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.context.annotation.Import;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

import java.util.List;

import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@WebMvcTest(controllers = IntakeController.class)
@Import({SecurityConfig.class, CorsConfig.class, GlobalExceptionHandler.class})
class IntakeControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @MockitoBean
    private AIIntakeService aiIntakeService;

    @Test
    void parseReturnsStructuredWorkloadsRequiringConfirmation() throws Exception {
        ExtractedWorkloadDto item = ExtractedWorkloadDto.builder()
                .name("Support Chat")
                .provider("openai")
                .modelId("gpt-4o")
                .requestsPerMonth(40_000L)
                .avgInputTokens(2_000)
                .avgOutputTokens(400)
                .taskType("CHAT")
                .qualityRequirement("GOOD_ENOUGH")
                .repeatedPrefixPct(60)
                .batchEligiblePct(0)
                .inferredFields(List.of("avgInputTokens", "avgOutputTokens"))
                .inferenceNote("Estimated support chat token footprint.")
                .build();

        AIIntakeResponseDto response = AIIntakeResponseDto.builder()
                .workloads(List.of(item))
                .requiresUserConfirmation(true)
                .build();

        when(aiIntakeService.parsePlainEnglish(anyString())).thenReturn(response);

        AIIntakeRequestDto request = new AIIntakeRequestDto(
                "We handle 40,000 customer support chats monthly on GPT-4 with a long system prompt."
        );

        mockMvc.perform(post("/api/v1/intake/parse")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.requiresUserConfirmation").value(true))
                .andExpect(jsonPath("$.workloads[0].modelId").value("gpt-4o"))
                .andExpect(jsonPath("$.workloads[0].inferredFields[0]").value("avgInputTokens"));
    }

    @Test
    void parseHandlesTimeoutGracefullyForManualFallback() throws Exception {
        when(aiIntakeService.parsePlainEnglish(anyString()))
                .thenThrow(new AIIntakeException("AI intake timed out after 12 seconds.", HttpStatus.GATEWAY_TIMEOUT));

        AIIntakeRequestDto request = new AIIntakeRequestDto(
                "We handle 40,000 customer support chats monthly on GPT-4."
        );

        mockMvc.perform(post("/api/v1/intake/parse")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isGatewayTimeout())
                .andExpect(jsonPath("$.message").value("AI intake timed out after 12 seconds."));
    }
}
