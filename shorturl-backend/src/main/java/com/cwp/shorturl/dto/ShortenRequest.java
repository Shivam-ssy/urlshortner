package com.cwp.shorturl.dto;

import jakarta.validation.constraints.*;
import lombok.Data;

@Data
public class ShortenRequest {
    @NotBlank
    @Pattern(regexp = "^https?://.*", message = "URL must start with http:// or https://")
    private String originalUrl;

    private boolean isPrivate = false;

    private Integer expiryDays;               // null = use app default (30 days)
}
