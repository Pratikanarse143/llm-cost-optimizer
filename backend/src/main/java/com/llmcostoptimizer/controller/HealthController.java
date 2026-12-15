package com.llmcostoptimizer.controller;

import com.llmcostoptimizer.dto.HealthResponse;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.time.Instant;
import java.util.Map;

@RestController
@RequestMapping("/api")
public class HealthController {

    private final String version;
    private final String phase;

    public HealthController(
            @Value("${app.version:0.1.0}") String version,
            @Value("${app.phase:Phase 1-2 Foundation}") String phase
    ) {
        this.version = version;
        this.phase = phase;
    }

    @GetMapping("/health")
    public ResponseEntity<HealthResponse> getHealth() {
        HealthResponse response = HealthResponse.builder()
                .status("UP")
                .service("LLM Cost Optimizer Backend")
                .version(version)
                .phase(phase)
                .timestamp(Instant.now())
                .capabilities(Map.of(
                        "runtime", "Java 21 + Spring Boot 3",
                        "database", "PostgreSQL + Flyway + Spring Data JPA",
                        "costEngine", "Deterministic BigDecimal",
                        "aiIntake", "Google Gemini API"
                ))
                .build();

        return ResponseEntity.ok(response);
    }
}
