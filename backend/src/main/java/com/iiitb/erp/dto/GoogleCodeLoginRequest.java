package com.iiitb.erp.dto;

import jakarta.validation.constraints.NotBlank;

public record GoogleCodeLoginRequest(
        @NotBlank(message = "Authorization code is required")
        String code,
        String redirectUri
) {}
