package com.codepulse.nexus.aigateway.dto;

import jakarta.validation.constraints.NotNull;
import java.util.Map;
import java.util.UUID;

public record RiskPredictionRequest(
    @NotNull UUID entityId,
    Map<String, Object> features
) {}
