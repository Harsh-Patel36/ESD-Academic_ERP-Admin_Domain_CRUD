package com.iiitb.erp.dto;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record DomainRequest(
        @NotBlank(message = "Program name is required")
        @Size(max = 100, message = "Program name must be at most 100 characters")
        String program,

        @NotBlank(message = "Batch is required")
        @Size(max = 20, message = "Batch must be at most 20 characters")
        String batch,

        @NotNull(message = "Capacity is required")
        @Min(value = 1, message = "Capacity must be greater than 0")
        Integer capacity,

        @NotBlank(message = "Qualification is required")
        @Size(max = 150, message = "Qualification must be at most 150 characters")
        String qualification
) {}
