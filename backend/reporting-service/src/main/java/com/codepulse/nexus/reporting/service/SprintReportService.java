package com.codepulse.nexus.reporting.service;

import com.codepulse.nexus.common.exception.ResourceNotFoundException;
import com.codepulse.nexus.reporting.dto.SprintReportResponse;
import com.codepulse.nexus.reporting.dto.SprintReportResponse.MemberWorkload;
import com.codepulse.nexus.reporting.dto.SprintReportResponse.SprintMetric;
import com.codepulse.nexus.reporting.entity.Project;
import com.codepulse.nexus.reporting.entity.Sprint;
import com.codepulse.nexus.reporting.repository.ProjectReportRepository;
import com.codepulse.nexus.reporting.repository.SprintReportRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@Transactional(readOnly = true)
public class SprintReportService {

    private static final Logger log = LoggerFactory.getLogger(SprintReportService.class);

    private final SprintReportRepository sprintReportRepository;
    private final ProjectReportRepository projectReportRepository;

    public SprintReportService(SprintReportRepository sprintReportRepository,
                               ProjectReportRepository projectReportRepository) {
        this.sprintReportRepository = sprintReportRepository;
        this.projectReportRepository = projectReportRepository;
    }

    public SprintReportResponse generateReport(UUID sprintId) {
        Sprint sprint = sprintReportRepository.findById(sprintId)
                .orElseThrow(() -> new ResourceNotFoundException("Sprint", sprintId));

        Project project = projectReportRepository.findById(sprint.getProjectId())
                .orElse(null);
        String projectName = project != null ? project.getName() : "";

        List<Object[]> statusCounts = sprintReportRepository.countTasksByStatusForSprint(sprintId);
        Map<String, Long> tasksByStatus = statusCounts.stream()
                .collect(Collectors.toMap(
                        row -> (String) row[0],
                        row -> ((Number) row[1]).longValue()));

        int totalTasks = tasksByStatus.values().stream().mapToLong(Long::longValue).sum();
        long completedTasks = tasksByStatus.getOrDefault("done", 0L);
        long inProgressTasks = tasksByStatus.getOrDefault("in_progress", 0L);
        long blockedTasks = tasksByStatus.getOrDefault("blocked", 0L);

        int overdueTasks = sprintReportRepository.countOverdueTasksForSprint(
                sprintId, Instant.now().minus(14, ChronoUnit.DAYS));

        int totalStoryPoints = sprintReportRepository.sumStoryPointsForSprint(sprintId) != null
                ? sprintReportRepository.sumStoryPointsForSprint(sprintId) : 0;
        int completedStoryPoints = sprintReportRepository.sumCompletedStoryPointsForSprint(sprintId);

        List<String> blockedTaskTitles = sprintReportRepository.findBlockedTaskTitles(sprintId);

        List<Object[]> workloadRows = sprintReportRepository.findActiveTaskCountByAssignee(sprintId);
        List<MemberWorkload> memberWorkload = workloadRows.stream()
                .map(row -> new MemberWorkload((UUID) row[0], ((Number) row[1]).longValue()))
                .toList();

        List<Object[]> metricRows = sprintReportRepository.findCodeMetricsForSprint(sprintId);
        List<SprintMetric> codeMetrics = metricRows.stream()
                .map(row -> new SprintMetric(
                        ((java.sql.Timestamp) row[0]).toInstant(),
                        ((Number) row[1]).intValue(),
                        ((Number) row[2]).intValue(),
                        ((Number) row[3]).intValue(),
                        ((Number) row[4]).intValue(),
                        (BigDecimal) row[5],
                        ((Number) row[6]).intValue()))
                .toList();

        double velocityAchievement = sprint.getVelocityPlanned() != null && sprint.getVelocityPlanned() > 0
                ? (sprint.getVelocityActual() != null
                    ? sprint.getVelocityActual().doubleValue() / sprint.getVelocityPlanned() * 100
                    : 0)
                : 0;

        log.debug("Sprint report generated for sprint {}", sprintId);

        return new SprintReportResponse(
                sprintId, sprint.getName(), sprint.getStatus(),
                sprint.getStartDate(), sprint.getEndDate(),
                sprint.getProjectId(), projectName,
                sprint.getVelocityPlanned(), sprint.getVelocityActual(),
                velocityAchievement,
                totalTasks, (int) completedTasks, (int) inProgressTasks,
                (int) blockedTasks, overdueTasks,
                totalStoryPoints, completedStoryPoints,
                tasksByStatus, blockedTaskTitles,
                memberWorkload, codeMetrics,
                sprint.getRetrospective());
    }
}
