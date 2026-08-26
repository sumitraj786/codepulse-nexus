package com.codepulse.nexus.reporting.service;

import com.codepulse.nexus.common.exception.ResourceNotFoundException;
import com.codepulse.nexus.reporting.dto.TeamVelocityResponse;
import com.codepulse.nexus.reporting.dto.TeamVelocityResponse.MemberSummary;
import com.codepulse.nexus.reporting.entity.Team;
import com.codepulse.nexus.reporting.repository.TeamReportRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.List;
import java.util.UUID;

@Service
@Transactional(readOnly = true)
public class TeamReportService {

    private static final Logger log = LoggerFactory.getLogger(TeamReportService.class);

    private final TeamReportRepository teamReportRepository;

    public TeamReportService(TeamReportRepository teamReportRepository) {
        this.teamReportRepository = teamReportRepository;
    }

    public TeamVelocityResponse getVelocity(UUID teamId) {
        Team team = teamReportRepository.findById(teamId)
                .orElseThrow(() -> new ResourceNotFoundException("Team", teamId));

        List<Object[]> memberRows = teamReportRepository.findMemberWorkload(teamId, team.getProjectId());
        List<MemberSummary> members = memberRows.stream()
                .map(row -> new MemberSummary(
                        (UUID) row[0],
                        (String) row[1],
                        ((Number) row[2]).intValue(),
                        ((Number) row[3]).intValue(),
                        ((Number) row[4]).intValue(),
                        ((Number) row[5]).intValue()))
                .toList();

        int totalCompleted = teamReportRepository.countCompletedTasksForTeam(teamId, team.getProjectId());
        int activeTasks = teamReportRepository.countActiveTasksForTeam(teamId, team.getProjectId());
        int overdueTasks = teamReportRepository.countOverdueTasksForTeam(
                teamId, team.getProjectId(), Instant.now().minus(14, ChronoUnit.DAYS));

        double avgCompletionRate = members.stream()
                .filter(m -> m.assignedTasks() > 0)
                .mapToDouble(m -> (double) m.completedTasks() / m.assignedTasks() * 100)
                .average()
                .orElse(0);

        int memberCount = members.size();

        log.debug("Team velocity report generated for team {}", teamId);

        return new TeamVelocityResponse(
                teamId, team.getName(), team.getProjectId(),
                team.getLeadUserId(), memberCount, members,
                avgCompletionRate, totalCompleted, activeTasks, overdueTasks);
    }
}
