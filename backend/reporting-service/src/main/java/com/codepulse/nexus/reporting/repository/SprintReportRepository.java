package com.codepulse.nexus.reporting.repository;

import com.codepulse.nexus.reporting.entity.Sprint;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;

@Repository
public interface SprintReportRepository extends JpaRepository<Sprint, UUID> {

    @Query(value = """
        SELECT t.status, COUNT(*) AS cnt
        FROM tasks t
        WHERE t.sprint_id = :sprintId
        GROUP BY t.status
        """, nativeQuery = true)
    List<Object[]> countTasksByStatusForSprint(@Param("sprintId") UUID sprintId);

    @Query(value = """
        SELECT t.title FROM tasks t
        WHERE t.sprint_id = :sprintId AND t.blocked = true
        """, nativeQuery = true)
    List<String> findBlockedTaskTitles(@Param("sprintId") UUID sprintId);

    @Query(value = """
        SELECT t.assignee_id, COUNT(*) AS cnt
        FROM tasks t
        WHERE t.sprint_id = :sprintId
          AND t.status NOT IN ('done', 'cancelled')
        GROUP BY t.assignee_id
        """, nativeQuery = true)
    List<Object[]> findActiveTaskCountByAssignee(@Param("sprintId") UUID sprintId);

    @Query(value = """
        SELECT COUNT(*) FROM tasks t
        WHERE t.sprint_id = :sprintId
          AND t.status = 'in_progress'
          AND t.started_at < :threshold
        """, nativeQuery = true)
    int countOverdueTasksForSprint(@Param("sprintId") UUID sprintId,
                                   @Param("threshold") java.time.Instant threshold);

    @Query(value = """
        SELECT cm.measured_at, cm.commits_count, cm.lines_added,
               cm.lines_deleted, cm.files_changed,
               cm.pr_cycle_time_hours, cm.review_comments
        FROM code_metrics cm
        JOIN tasks t ON cm.task_id = t.id
        WHERE t.sprint_id = :sprintId
        ORDER BY cm.measured_at DESC
        """, nativeQuery = true)
    List<Object[]> findCodeMetricsForSprint(@Param("sprintId") UUID sprintId);

    @Query(value = """
        SELECT SUM(t.story_points) FROM tasks t WHERE t.sprint_id = :sprintId
        """, nativeQuery = true)
    Integer sumStoryPointsForSprint(@Param("sprintId") UUID sprintId);

    @Query(value = """
        SELECT COALESCE(SUM(t.story_points), 0) FROM tasks t
        WHERE t.sprint_id = :sprintId AND t.status = 'done'
        """, nativeQuery = true)
    int sumCompletedStoryPointsForSprint(@Param("sprintId") UUID sprintId);
}
