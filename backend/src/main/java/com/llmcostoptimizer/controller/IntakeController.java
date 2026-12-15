package com.llmcostoptimizer.controller;

import com.llmcostoptimizer.dto.AIIntakeRequestDto;
import com.llmcostoptimizer.dto.AIIntakeResponseDto;
import com.llmcostoptimizer.service.AIIntakeService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/intake")
public class IntakeController {

    private final AIIntakeService aiIntakeService;

    public IntakeController(AIIntakeService aiIntakeService) {
        this.aiIntakeService = aiIntakeService;
    }

    @PostMapping("/parse")
    public ResponseEntity<AIIntakeResponseDto> parsePlainEnglish(
            @Valid @RequestBody AIIntakeRequestDto request
    ) {
        return ResponseEntity.ok(aiIntakeService.parsePlainEnglish(request.getDescription()));
    }
}
