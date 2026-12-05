package com.iiitb.erp.dto;

public record DomainResponse(
        Integer domainId,
        String program,
        String batch,
        Integer capacity,
        String qualification,
        long enrolledCount,
        long availableSeats
) {}
