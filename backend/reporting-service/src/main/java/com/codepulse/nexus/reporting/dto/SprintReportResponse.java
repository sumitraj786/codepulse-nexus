package com.codepulse.nexus.reporting.dto;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;
import java.util.List;
import java.util.Map;
import java.util.UUID;

public record SprintReportResponse(
    UUID sprintId,
    String sprintName,
    String status,
    LocalDate startDate,
    LocalDate endDate,
    UUID projectId,
    String projectName,
    Integer velocityPlanned,
    Integer velocityActual,
    double velocityAchievement,
    int totalTasks,
    int completedTasks,
    int inProgressTasks,
    int blockedTasks,
    int overdueTasks,
    int totalStoryPoints,
    int completedStoryPoints,
    Map<String, Long> tasksByStatus,
    List<String> blockedTaskTitles,
    List<MemberWorkload> memberWorkload,
    List<SprintMetric> codeMetrics,
    String retrospective
) {

    public record MemberWorkload(UUID userId, long activeTaskCount) {}

    public record SprintMetric(
        Instant measuredAt,
        int commitsCount,
        int linesAdded,
        int linesDeleted,
        int filesChanged,
        BigDecimal prCycleTimeHours,
        int reviewComments
    ) {}
}
