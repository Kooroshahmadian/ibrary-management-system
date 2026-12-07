package com.library.backend.eligibility.dto;

public record EligibilityResponse(
        boolean eligible,
        String message
) {}
