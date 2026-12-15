package com.llmcostoptimizer.controller;

import com.llmcostoptimizer.dto.ModelPricingDto;
import com.llmcostoptimizer.service.ModelPricingService;
import java.util.List;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/models")
public class ModelPricingController {

    private final ModelPricingService modelPricingService;

    public ModelPricingController(ModelPricingService modelPricingService) {
        this.modelPricingService = modelPricingService;
    }

    @GetMapping
    public ResponseEntity<List<ModelPricingDto>> getActiveCatalog(
            @RequestParam(name = "provider", required = false) String provider
    ) {
        return ResponseEntity.ok(modelPricingService.getActiveModels(provider));
    }
}
