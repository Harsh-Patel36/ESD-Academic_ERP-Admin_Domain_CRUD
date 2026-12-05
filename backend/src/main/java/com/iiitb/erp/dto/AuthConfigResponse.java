package com.iiitb.erp.dto;

public record AuthConfigResponse(
        String googleClientId,
        boolean googleConfigured
) {}
