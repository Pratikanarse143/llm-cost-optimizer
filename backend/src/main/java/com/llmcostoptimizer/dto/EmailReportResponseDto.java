package com.llmcostoptimizer.dto;

import lombok.Builder;
import lombok.Value;

@Value
@Builder
public class EmailReportResponseDto {
    boolean sent;
    String shareToken;
    String publicUrl;
    String message;
}
