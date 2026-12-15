package com.llmcostoptimizer.costengine;

import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.math.MathContext;
import java.math.RoundingMode;

@Service
public class CostCalculationService {

    private static final BigDecimal ONE_MILLION = new BigDecimal("1000000");

    public BigDecimal calculateMonthlyInputCost(long requestsPerMonth, int avgInputTokens, BigDecimal inputPricePer1M) {
        if (requestsPerMonth <= 0 || avgInputTokens <= 0) {
            return BigDecimal.ZERO;
        }
        return BigDecimal.valueOf(requestsPerMonth)
                .multiply(BigDecimal.valueOf(avgInputTokens), MathContext.DECIMAL64)
                .multiply(inputPricePer1M, MathContext.DECIMAL64)
                .divide(ONE_MILLION, MathContext.DECIMAL64);
    }

    public BigDecimal calculateMonthlyOutputCost(long requestsPerMonth, int avgOutputTokens, BigDecimal outputPricePer1M) {
        if (requestsPerMonth <= 0 || avgOutputTokens <= 0) {
            return BigDecimal.ZERO;
        }
        return BigDecimal.valueOf(requestsPerMonth)
                .multiply(BigDecimal.valueOf(avgOutputTokens), MathContext.DECIMAL64)
                .multiply(outputPricePer1M, MathContext.DECIMAL64)
                .divide(ONE_MILLION, MathContext.DECIMAL64);
    }

    public BigDecimal calculateMonthlyCost(CatalogModel model, long requestsPerMonth, int avgInputTokens, int avgOutputTokens) {
        BigDecimal input = calculateMonthlyInputCost(requestsPerMonth, avgInputTokens, model.getInputPer1M());
        BigDecimal output = calculateMonthlyOutputCost(requestsPerMonth, avgOutputTokens, model.getOutputPer1M());
        return input.add(output, MathContext.DECIMAL64);
    }

    public BigDecimal roundCurrency(BigDecimal amount) {
        return amount.setScale(2, RoundingMode.HALF_UP);
    }
}
