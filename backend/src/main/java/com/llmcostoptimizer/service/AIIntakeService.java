package com.llmcostoptimizer.service;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.llmcostoptimizer.ai.GeminiIntakeClient;
import com.llmcostoptimizer.costengine.CatalogModel;
import com.llmcostoptimizer.costengine.ModelSpecCatalog;
import com.llmcostoptimizer.dto.AIIntakeResponseDto;
import com.llmcostoptimizer.dto.AIIntakeResponseDto.ExtractedWorkloadDto;
import com.llmcostoptimizer.exception.AIIntakeException;
import jakarta.validation.ConstraintViolation;
import jakarta.validation.Validator;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.Set;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class AIIntakeService {

    private final GeminiIntakeClient geminiClient;
    private final ModelSpecCatalog catalog;
    private final ObjectMapper objectMapper;
    private final Validator validator;

    public AIIntakeResponseDto parsePlainEnglish(String description) {
        String rawJson = geminiClient.extractWorkloadsJson(description);
        return parseAndValidateJson(rawJson);
    }

    public AIIntakeResponseDto parseAndValidateJson(String rawJson) {
        AIIntakeResponseDto parsed;
        try {
            parsed = objectMapper.readValue(rawJson, AIIntakeResponseDto.class);
        } catch (JsonProcessingException ex) {
            throw new AIIntakeException(
                    "AI intake returned invalid JSON and could not be parsed. Please enter workloads manually.",
                    HttpStatus.UNPROCESSABLE_ENTITY
            );
        }

        if (parsed == null || parsed.getWorkloads() == null || parsed.getWorkloads().isEmpty()) {
            throw new AIIntakeException(
                    "AI intake did not identify any workloads. Please configure your workloads manually.",
                    HttpStatus.UNPROCESSABLE_ENTITY
            );
        }

        for (ExtractedWorkloadDto item : parsed.getWorkloads()) {
            if (item.getInferredFields() == null) {
                item.setInferredFields(new ArrayList<>());
            }
            CatalogModel resolved = catalog.resolveOrDefault(item.getModelId());
            if (!resolved.getModelId().equalsIgnoreCase(item.getModelId())) {
                item.setModelId(resolved.getModelId());
                if (!item.getInferredFields().contains("modelId")) {
                    item.getInferredFields().add("modelId");
                }
            }
            item.setProvider(resolved.getProvider());
        }

        parsed.setRequiresUserConfirmation(true);

        Set<ConstraintViolation<AIIntakeResponseDto>> violations = validator.validate(parsed);
        if (!violations.isEmpty()) {
            String details = violations.stream()
                    .map(ConstraintViolation::getMessage)
                    .collect(Collectors.joining("; "));
            throw new AIIntakeException(
                    "AI extraction failed schema validation: " + details,
                    HttpStatus.UNPROCESSABLE_ENTITY
            );
        }

        return parsed;
    }
}
