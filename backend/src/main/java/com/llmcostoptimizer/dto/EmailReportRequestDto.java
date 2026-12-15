package com.llmcostoptimizer.dto;

import jakarta.validation.constraints.Email;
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
public class EmailReportRequestDto {

    @NotBlank(message = "A valid email address is required.")
    @Email(message = "Please enter a valid email address.")
    @Size(max = 255)
    private String email;

    @Size(max = 160, message = "Company name must not exceed 160 characters.")
    private String companyName;
}
