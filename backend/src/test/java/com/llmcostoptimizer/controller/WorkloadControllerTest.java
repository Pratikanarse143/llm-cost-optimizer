package com.llmcostoptimizer.controller;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.llmcostoptimizer.config.CorsConfig;
import com.llmcostoptimizer.dto.WorkloadRequestDto;
import com.llmcostoptimizer.dto.WorkloadResponseDto;
import com.llmcostoptimizer.exception.GlobalExceptionHandler;
import com.llmcostoptimizer.security.SecurityConfig;
import com.llmcostoptimizer.service.WorkloadService;
import java.time.Instant;
import java.util.List;
import java.util.UUID;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.context.annotation.Import;
import org.springframework.http.MediaType;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@WebMvcTest(controllers = WorkloadController.class)
@Import({SecurityConfig.class, CorsConfig.class, GlobalExceptionHandler.class})
class WorkloadControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @MockitoBean
    private WorkloadService workloadService;

    @Test
    void listWorkloadsReturnsOkArray() throws Exception {
        WorkloadResponseDto dto = WorkloadResponseDto.builder()
                .id(UUID.randomUUID())
                .name("Support Chat")
                .provider("openai")
                .modelId("gpt-4o")
                .requestsPerMonth(40000L)
                .avgInputTokens(2000)
                .avgOutputTokens(500)
                .taskType("CHAT")
                .qualityRequirement("GOOD_ENOUGH")
                .repeatedPrefixPct(60)
                .batchEligiblePct(0)
                .intakeSource("MANUAL")
                .createdAt(Instant.now())
                .updatedAt(Instant.now())
                .build();

        when(workloadService.listWorkloads()).thenReturn(List.of(dto));

        mockMvc.perform(get("/api/v1/workloads"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].name").value("Support Chat"))
                .andExpect(jsonPath("$[0].modelId").value("gpt-4o"));
    }

    @Test
    void createValidWorkloadReturnsCreated() throws Exception {
        UUID createdId = UUID.randomUUID();
        WorkloadRequestDto request = WorkloadRequestDto.builder()
                .name("Nightly Ticket Tagger")
                .provider("openai")
                .modelId("gpt-5-mini")
                .requestsPerMonth(100000L)
                .avgInputTokens(800)
                .avgOutputTokens(60)
                .taskType("CLASSIFICATION")
                .qualityRequirement("CHEAPEST")
                .repeatedPrefixPct(40)
                .batchEligiblePct(100)
                .build();

        WorkloadResponseDto response = WorkloadResponseDto.builder()
                .id(createdId)
                .name(request.getName())
                .provider(request.getProvider())
                .modelId(request.getModelId())
                .requestsPerMonth(request.getRequestsPerMonth())
                .avgInputTokens(request.getAvgInputTokens())
                .avgOutputTokens(request.getAvgOutputTokens())
                .taskType(request.getTaskType())
                .qualityRequirement(request.getQualityRequirement())
                .repeatedPrefixPct(request.getRepeatedPrefixPct())
                .batchEligiblePct(request.getBatchEligiblePct())
                .intakeSource("MANUAL")
                .createdAt(Instant.now())
                .updatedAt(Instant.now())
                .build();

        when(workloadService.createWorkload(any(WorkloadRequestDto.class))).thenReturn(response);

        mockMvc.perform(post("/api/v1/workloads")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.id").value(createdId.toString()))
                .andExpect(jsonPath("$.name").value("Nightly Ticket Tagger"));
    }

    @Test
    void createInvalidWorkloadReturnsBadRequestWithFieldErrors() throws Exception {
        WorkloadRequestDto invalid = WorkloadRequestDto.builder()
                .name("")
                .provider("openai")
                .modelId("gpt-4o")
                .requestsPerMonth(0L)
                .avgInputTokens(500)
                .avgOutputTokens(100)
                .taskType("INVALID")
                .qualityRequirement("GOOD_ENOUGH")
                .repeatedPrefixPct(120)
                .batchEligiblePct(0)
                .build();

        mockMvc.perform(post("/api/v1/workloads")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(invalid)))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.fieldErrors.name").exists())
                .andExpect(jsonPath("$.fieldErrors.requestsPerMonth").exists())
                .andExpect(jsonPath("$.fieldErrors.repeatedPrefixPct").exists());
    }

    @Test
    void deleteWorkloadReturnsNoContent() throws Exception {
        mockMvc.perform(delete("/api/v1/workloads/{id}", UUID.randomUUID()))
                .andExpect(status().isNoContent());
    }
}
