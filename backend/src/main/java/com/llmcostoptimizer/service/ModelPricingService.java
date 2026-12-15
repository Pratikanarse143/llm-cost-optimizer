package com.llmcostoptimizer.service;

import com.llmcostoptimizer.dto.ModelPricingDto;
import com.llmcostoptimizer.entity.ModelPricing;
import com.llmcostoptimizer.repository.ModelPricingRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class ModelPricingService {

    private final ModelPricingRepository modelPricingRepository;

    public List<ModelPricingDto> getActiveModels(String provider) {
        List<ModelPricing> models = (provider != null && !provider.isBlank())
                ? modelPricingRepository.findAllByProviderIgnoreCaseAndActiveTrue(provider.trim())
                : modelPricingRepository.findAllByActiveTrueOrderByProviderAscInputPricePerMillionAsc();

        return models.stream()
                .map(this::toDto)
                .toList();
    }

    private ModelPricingDto toDto(ModelPricing entity) {
        return ModelPricingDto.builder()
                .id(entity.getId())
                .provider(entity.getProvider())
                .modelId(entity.getModelId())
                .displayName(entity.getDisplayName())
                .tier(entity.getTier())
                .inputPricePerMillion(entity.getInputPricePerMillion())
                .outputPricePerMillion(entity.getOutputPricePerMillion())
                .cacheWritePerMillion(entity.getCacheWritePerMillion())
                .cacheReadPerMillion(entity.getCacheReadPerMillion())
                .batchDiscountPct(entity.getBatchDiscountPct())
                .minCacheTokens(entity.getMinCacheTokens())
                .supportsCaching(entity.getSupportsCaching())
                .supportsBatch(entity.getSupportsBatch())
                .sourceUrl(entity.getSourceUrl())
                .build();
    }
}
