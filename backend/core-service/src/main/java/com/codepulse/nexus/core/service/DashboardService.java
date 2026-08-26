package com.codepulse.nexus.core.service;

import com.codepulse.nexus.common.dto.pagination.PageResponseDto;
import com.codepulse.nexus.core.dto.response.ProjectResponse;
import com.codepulse.nexus.core.dto.response.SprintResponse;
import com.codepulse.nexus.core.entity.enums.TaskStatus;
import com.codepulse.nexus.core.repository.ProjectRepository;
import com.codepulse.nexus.core.repository.SprintRepository;
import com.codepulse.nexus.core.repository.TaskRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.HashMap;
import java.util.Map;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@Transactional(readOnly = true)
public class DashboardService {

    private static final Logger log = LoggerFactory.getLogger(DashboardService.class);

    private final ProjectRepository projectRepository;
    private final SprintRepository sprintRepository;
    private final TaskRepository taskRepository;

    public DashboardService(ProjectRepository projectRepository,
                            SprintRepository sprintRepository,
                            TaskRepository taskRepository) {
        this.projectRepository = projectRepository;
        this.sprintRepository = sprintRepository;
        this.taskRepository = taskRepository;
    }

    public com.codepulse.nexus.core.dto.response.DashboardSummaryResponse getSummary(UUID projectId) {
        int totalProjects = (int) projectRepository.count();
        int activeSprints = sprintRepository.countByProjectIdAndStatusIn(
                projectId, java.util.List.of(
                        com.codepulse.nexus.core.entity.enums.SprintStatus.active));

        Instant twoWeeksAgo = Instant.now().minus(14, ChronoUnit.DAYS);
        int overdueTasks = taskRepository.countOverdueByProjectId(projectId, twoWeeksAgo);

        long unassignedTasks = taskRepository.findBySprintIdAndStatus(
                null, TaskStatus.backlog).size();

        Map<String, Long> tasksByStatus = taskRepository.countByStatusForProject(projectId)
                .stream()
                .collect(Collectors.toMap(
                        row -> ((TaskStatus) row[0]).name(),
                        row -> (Long) row[1]));

        java.util.List<com.codepulse.nexus.core.dto.response.DashboardSummaryResponse.SprintSummary> sprintSummaries =
                sprintRepository.findActiveAndPlannedByProjectId(projectId).stream()
                        .map(s -> {
                            int total = s.getTasks().size();
                            int done = (int) s.getTasks().stream()
                                    .filter(t -> t.getStatus() == TaskStatus.done).count();
                            double pct = total > 0 ? (done * 100.0 / total) : 0;
                            return new com.codepulse.nexus.core.dto.response.DashboardSummaryResponse.SprintSummary(
                                    s.getId(), s.getName(), projectId, "", total, done, pct);
                        }).toList();

        return new com.codepulse.nexus.core.dto.response.DashboardSummaryResponse(
                totalProjects, activeSprints, overdueTasks, (int) unassignedTasks,
                tasksByStatus, sprintSummaries, java.util.List.of());
    }
}
