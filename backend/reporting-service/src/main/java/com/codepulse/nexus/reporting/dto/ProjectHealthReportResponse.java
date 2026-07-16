package com.codepulse.nexus.reporting.dto;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.Map;
import java.util.UUID;

public record ProjectHealthReportResponse(
    UUID projectId,
    String projectName,
    String status,
    LocalDate startDate,
    LocalDate endDate,
    int totalSprints,
    int activeSprints,
    int completedSprints,
    int totalTasks,
    int completedTasks,
    int overdueTasks,
    int blockedTasks,
    Map<String, Long> tasksByStatus,
    List<SprintSummary> sprintSummaries,
    RiskSummary riskSummary
) {

    public record SprintSummary(
        UUID sprintId,
        String name,
        String status,
        int totalTasks,
        int completedTasks,
        double completionPercentage,
        Integer velocityPlanned,
        Integer velocityActual
    ) {}

    public record RiskSummary(
        BigDecimal riskScore,
        BigDecimal delayProbability,
        BigDecimal burnoutRisk,
        String recommendedAction
    ) {

        public static RiskSummary empty() {
            return new RiskSummary(null, null, null, null);
        }
    }
}
