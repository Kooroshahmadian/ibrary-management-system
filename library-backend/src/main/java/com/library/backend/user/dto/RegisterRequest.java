package com.library.backend.user.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;

public record RegisterRequest(
        @NotBlank String name,
        @NotBlank String lastName,
        @NotBlank @Pattern(regexp = "09[0-9]{9}") String phoneNumber,
        @NotBlank String password
) {
}