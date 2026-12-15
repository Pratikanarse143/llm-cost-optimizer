package com.llmcostoptimizer.service;

import com.llmcostoptimizer.costengine.CatalogModel;
import com.llmcostoptimizer.costengine.CatalogModel.Capability;
import com.llmcostoptimizer.costengine.CostCalculationService;
import com.llmcostoptimizer.costengine.ModelSpecCatalog;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.util.Comparator;
import java.util.List;

@Service
@RequiredArgsConstructor
public class ModelRecommendationService {

    public record RankedCandidate(CatalogModel model, BigDecimal rawMonthlyCost) {}

    private final ModelSpecCatalog catalog;
    private final CostCalculationService costCalculationService;

    public boolean meetsQualityRequirement(Capability capability, String qualityRequirement) {
        if (capability == Capability.UNSUITABLE) {
            return false;
        }
        return switch (qualityRequirement) {
            case "FRONTIER" -> capability == Capability.FRONTIER;
            case "GOOD_ENOUGH" -> capability == Capability.FRONTIER || capability == Capability.STRONG;
            default -> true;
        };
    }

    public List<RankedCandidate> rankEligibleModels(
            CatalogModel currentModel,
            String taskType,
            String qualityRequirement,
            long requestsPerMonth,
            int avgInputTokens,
            int avgOutputTokens
    ) {
        List<CatalogModel> eligible = catalog.getAllModels().stream()
                .filter(m -> meetsQualityRequirement(m.capabilityFor(taskType), qualityRequirement))
                .toList();

        List<CatalogModel> pool = eligible.isEmpty() ? List.of(currentModel) : eligible;

        return pool.stream()
                .map(m -> new RankedCandidate(
                        m,
                        costCalculationService.calculateMonthlyCost(m, requestsPerMonth, avgInputTokens, avgOutputTokens)
                ))
                .sorted(Comparator.comparing(RankedCandidate::rawMonthlyCost))
                .toList();
    }

    public String buildTradeOffNote(CatalogModel option, CatalogModel current, String taskType) {
        if (option.getModelId().equals(current.getModelId())) {
            return "Current baseline model already active on this workload.";
        }
        Capability cap = option.capabilityFor(taskType);
        return switch (option.getTier()) {
            case SMALL -> cap.name() + " tier for " + taskType + "; lowest cost and latency for bounded prompts.";
            case MID_TIER -> cap.name() + " tier for " + taskType + "; strong balance of reasoning headroom and token cost.";
            case FLAGSHIP -> cap.name() + " tier for " + taskType + "; preserves flagship quality at lower provider list rates.";
        };
    }
}
