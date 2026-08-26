package com.codepulse.nexus.reporting.dto;

import java.util.List;
import java.util.UUID;

public record TeamVelocityResponse(
    UUID teamId,
    String teamName,
    UUID projectId,
    UUID leadUserId,
    int memberCount,
    List<MemberSummary> members,
    double avgCompletionRate,
    int totalCompletedTasks,
    int activeTasks,
    int overdueTasks
) {

    public record MemberSummary(
        UUID userId,
        String role,
        int assignedTasks,
        int completedTasks,
        int activeTasks,
        int totalStoryPoints
    ) {}
}
