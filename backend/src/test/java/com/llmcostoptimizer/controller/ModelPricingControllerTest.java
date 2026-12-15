package com.llmcostoptimizer.controller;

import com.llmcostoptimizer.config.CorsConfig;
import com.llmcostoptimizer.dto.ModelPricingDto;
import com.llmcostoptimizer.exception.GlobalExceptionHandler;
import com.llmcostoptimizer.security.SecurityConfig;
import com.llmcostoptimizer.service.ModelPricingService;
import java.math.BigDecimal;
import java.util.List;
import java.util.UUID;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.context.annotation.Import;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@WebMvcTest(controllers = ModelPricingController.class)
@Import({SecurityConfig.class, CorsConfig.class, GlobalExceptionHandler.class})
class ModelPricingControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @MockitoBean
    private ModelPricingService modelPricingService;

    @Test
    void getCatalogReturnsActiveModelPricing() throws Exception {
        ModelPricingDto dto = ModelPricingDto.builder()
                .id(UUID.randomUUID())
                .provider("OpenAI")
                .modelId("gpt-5")
                .displayName("GPT-5")
                .tier("FLAGSHIP")
                .inputPricePerMillion(new BigDecimal("1.250000"))
                .outputPricePerMillion(new BigDecimal("10.000000"))
                .supportsCaching(true)
                .supportsBatch(true)
                .sourceUrl("https://openai.com/api/pricing/")
                .build();

        when(modelPricingService.getActiveModels(null)).thenReturn(List.of(dto));

        mockMvc.perform(get("/api/v1/models"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].modelId").value("gpt-5"))
                .andExpect(jsonPath("$[0].provider").value("OpenAI"));
    }
}
