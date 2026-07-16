package com.codepulse.nexus.core.dto.response;

import java.util.List;
import java.util.Map;
import java.util.UUID;

public record DashboardSummaryResponse(
    int totalProjects,
    int activeSprints,
    int overdueTasks,
    int unassignedTasks,
    Map<String, Long> tasksByStatus,
    List<SprintSummary> activeSprintList,
    List<WorkloadResponse> teamWorkload
) {

    public record SprintSummary(UUID id, String name, UUID projectId, String projectName,
                                 int totalTasks, int completedTasks, double completionPercentage) {}
}
