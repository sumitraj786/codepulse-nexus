package com.codepulse.nexus.reporting.dto;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;
import java.util.UUID;

public record RiskTrendResponse(
    UUID entityId,
    String entityType,
    List<RiskSnapshot> snapshots
) {

    public record RiskSnapshot(
        UUID predictionId,
        BigDecimal riskScore,
        BigDecimal delayProbability,
        BigDecimal burnoutRisk,
        BigDecimal velocityDeviation,
        String recommendedAction,
        String modelVersion,
        Instant predictedAt
    ) {}
}
