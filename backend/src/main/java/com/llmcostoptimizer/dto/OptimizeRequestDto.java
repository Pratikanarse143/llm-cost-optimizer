package com.llmcostoptimizer.dto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class OptimizeRequestDto {

    @Size(max = 200, message = "Report title must not exceed 200 characters.")
    private String title;

    @NotEmpty(message = "At least one workload is required for optimization.")
    @Size(max = 25, message = "Maximum 25 workloads per optimization request.")
    @Valid
    private List<WorkloadRequestDto> workloads;
}
