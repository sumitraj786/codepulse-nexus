package com.codepulse.nexus.reporting.service;

import com.codepulse.nexus.common.exception.ResourceNotFoundException;
import com.codepulse.nexus.reporting.dto.ProjectHealthReportResponse;
import com.codepulse.nexus.reporting.dto.ProjectHealthReportResponse.RiskSummary;
import com.codepulse.nexus.reporting.dto.ProjectHealthReportResponse.SprintSummary;
import com.codepulse.nexus.reporting.entity.Project;
import com.codepulse.nexus.reporting.repository.ProjectReportRepository;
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
public class ProjectReportService {

    private static final Logger log = LoggerFactory.getLogger(ProjectReportService.class);

    private final ProjectReportRepository projectReportRepository;

    public ProjectReportService(ProjectReportRepository projectReportRepository) {
        this.projectReportRepository = projectReportRepository;
    }

    public ProjectHealthReportResponse generateReport(UUID projectId) {
        Project project = projectReportRepository.findById(projectId)
                .orElseThrow(() -> new ResourceNotFoundException("Project", projectId));

        List<Object[]> statusCounts = projectReportRepository.countTasksByStatusForProject(projectId);
        Map<String, Long> tasksByStatus = statusCounts.stream()
                .collect(Collectors.toMap(
                        row -> (String) row[0],
                        row -> ((Number) row[1]).longValue()));

        int totalTasks = tasksByStatus.values().stream().mapToLong(Long::longValue).sum();
        int completedTasks = projectReportRepository.countCompletedTasksForProject(projectId);
        int overdueTasks = projectReportRepository.countOverdueTasksForProject(
                projectId, Instant.now().minus(14, ChronoUnit.DAYS));
        int blockedTasks = projectReportRepository.countBlockedTasksForProject(projectId);

        List<Object[]> sprintRows = projectReportRepository.findSprintSummariesForProject(projectId);
        List<SprintSummary> sprintSummaries = sprintRows.stream().map(row -> {
            int total = ((Number) row[3]).intValue();
            int done = ((Number) row[4]).intValue();
            double pct = total > 0 ? (done * 100.0 / total) : 0;
            return new SprintSummary(
                    (UUID) row[0], (String) row[1], (String) row[2],
                    total, done, pct,
                    (Integer) row[5], (Integer) row[6]);
        }).toList();

        long activeSprints = sprintSummaries.stream()
                .filter(s -> "active".equals(s.status())).count();
        long completedSprintsCount = sprintSummaries.stream()
                .filter(s -> "completed".equals(s.status())).count();

        RiskSummary riskSummary = buildRiskSummary(projectId);

        log.debug("Project health report generated for project {}", projectId);

        return new ProjectHealthReportResponse(
                projectId, project.getName(), project.getStatus(),
                project.getStartDate(), project.getEndDate(),
                sprintSummaries.size(), (int) activeSprints, (int) completedSprintsCount,
                totalTasks, completedTasks, overdueTasks, blockedTasks,
                tasksByStatus, sprintSummaries, riskSummary);
    }

    private RiskSummary buildRiskSummary(UUID projectId) {
        List<Object[]> riskRows = projectReportRepository.findLatestRiskForProject(projectId);
        if (riskRows.isEmpty()) {
            return RiskSummary.empty();
        }
        Object[] row = riskRows.get(0);
        return new RiskSummary(
                (BigDecimal) row[0],
                (BigDecimal) row[1],
                (BigDecimal) row[2],
                (String) row[3]);
    }
}
