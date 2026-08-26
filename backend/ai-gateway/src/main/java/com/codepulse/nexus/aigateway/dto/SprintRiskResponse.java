package com.codepulse.nexus.aigateway.dto;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.UUID;

public record SprintRiskResponse(
    UUID sprintId,
    String sprintName,
    BigDecimal riskScore,
    BigDecimal delayProbability,
    BigDecimal velocityDeviation,
    String riskLevel,
    String recommendedAction,
    Instant predictedAt
) {}
