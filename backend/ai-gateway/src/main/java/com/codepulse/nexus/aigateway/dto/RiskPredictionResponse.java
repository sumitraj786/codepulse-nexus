package com.codepulse.nexus.aigateway.dto;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.UUID;

public record RiskPredictionResponse(
    UUID predictionId,
    UUID entityId,
    String entityType,
    BigDecimal riskScore,
    BigDecimal delayProbability,
    BigDecimal burnoutRisk,
    BigDecimal velocityDeviation,
    String recommendedAction,
    String modelVersion,
    Instant predictedAt
) {}
