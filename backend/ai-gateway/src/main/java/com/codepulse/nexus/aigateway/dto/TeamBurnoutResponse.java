package com.codepulse.nexus.aigateway.dto;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.UUID;

public record TeamBurnoutResponse(
    UUID teamId,
    String teamName,
    BigDecimal burnoutRisk,
    String riskLevel,
    int activeMembers,
    long totalActiveTasks,
    double avgWorkloadPerMember,
    String recommendedAction,
    Instant predictedAt
) {}
