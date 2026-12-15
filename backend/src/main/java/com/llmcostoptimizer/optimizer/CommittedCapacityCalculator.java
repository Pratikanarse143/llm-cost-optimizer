package com.llmcostoptimizer.optimizer;

import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.math.MathContext;

@Component
public class CommittedCapacityCalculator {

    public static final BigDecimal COMMITTED_DISCOUNT_RATE = new BigDecimal("0.20");
    public static final String ASSUMPTION_LABEL =
            "Assignment Assumption: Additional 20% committed-capacity discount on remaining eligible list spend.";

    public BigDecimal calculate(BigDecimal postRoutingUsd) {
        if (postRoutingUsd.compareTo(BigDecimal.ZERO) <= 0) {
            return BigDecimal.ZERO;
        }
        return postRoutingUsd.multiply(COMMITTED_DISCOUNT_RATE, MathContext.DECIMAL64);
    }
}
