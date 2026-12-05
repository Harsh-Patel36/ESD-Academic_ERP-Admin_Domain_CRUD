package com.iiitb.erp.dto;

import jakarta.validation.constraints.NotBlank;

public record GoogleLoginRequest(
        @NotBlank(message = "Google idToken is required")
        String idToken
) {}
