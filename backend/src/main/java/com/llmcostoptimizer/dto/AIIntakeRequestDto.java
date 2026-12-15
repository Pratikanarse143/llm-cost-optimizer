package com.llmcostoptimizer.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AIIntakeRequestDto {

    @NotBlank(message = "Please describe your AI usage before running extraction.")
    @Size(min = 10, max = 4000, message = "Description must be between 10 and 4,000 characters.")
    private String description;
}
