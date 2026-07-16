package com.codepulse.nexus.reporting.repository;

import com.codepulse.nexus.reporting.entity.Project;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.stream.Collectors;

@Repository
public interface ProjectReportRepository extends JpaRepository<Project, UUID> {

    @Query(value = """
        SELECT t.status, COUNT(*) AS cnt
        FROM tasks t
        JOIN sprints s ON t.sprint_id = s.id
        WHERE s.project_id = :projectId
        GROUP BY t.status
        """, nativeQuery = true)
    List<Object[]> countTasksByStatusForProject(@Param("projectId") UUID projectId);

    @Query(value = """
        SELECT COUNT(*) FROM tasks t
        JOIN sprints s ON t.sprint_id = s.id
        WHERE s.project_id = :projectId
          AND t.status = 'in_progress'
          AND t.started_at < :threshold
        """, nativeQuery = true)
    int countOverdueTasksForProject(@Param("projectId") UUID projectId,
                                    @Param("threshold") java.time.Instant threshold);

    @Query(value = """
        SELECT COUNT(*) FROM tasks t
        JOIN sprints s ON t.sprint_id = s.id
        WHERE s.project_id = :projectId AND t.blocked = true
        """, nativeQuery = true)
    int countBlockedTasksForProject(@Param("projectId") UUID projectId);

    @Query(value = """
        SELECT COUNT(*) FROM tasks t
        JOIN sprints s ON t.sprint_id = s.id
        WHERE s.project_id = :projectId AND t.status = 'done'
        """, nativeQuery = true)
    int countCompletedTasksForProject(@Param("projectId") UUID projectId);

    @Query(value = """
        SELECT s.id, s.name, s.status,
               COUNT(t.id) AS total_tasks,
               COUNT(t.id) FILTER (WHERE t.status = 'done') AS completed_tasks,
               s.velocity_planned, s.velocity_actual
        FROM sprints s
        LEFT JOIN tasks t ON t.sprint_id = s.id
        WHERE s.project_id = :projectId
        GROUP BY s.id, s.name, s.status, s.velocity_planned, s.velocity_actual
        ORDER BY s.start_date ASC
        """, nativeQuery = true)
    List<Object[]> findSprintSummariesForProject(@Param("projectId") UUID projectId);

    @Query(value = """
        SELECT rp.risk_score, rp.delay_probability, rp.burnout_risk, rp.recommended_action
        FROM risk_predictions rp
        WHERE rp.entity_type = 'sprint'
          AND rp.entity_id IN (
              SELECT s.id FROM sprints s WHERE s.project_id = :projectId
          )
          AND (rp.expires_at IS NULL OR rp.expires_at > NOW())
        ORDER BY rp.predicted_at DESC
        LIMIT 1
        """, nativeQuery = true)
    List<Object[]> findLatestRiskForProject(@Param("projectId") UUID projectId);
}
