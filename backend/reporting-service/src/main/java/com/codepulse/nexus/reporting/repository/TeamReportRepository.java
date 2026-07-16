package com.codepulse.nexus.reporting.repository;

import com.codepulse.nexus.reporting.entity.Team;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;

@Repository
public interface TeamReportRepository extends JpaRepository<Team, UUID> {

    @Query(value = """
        SELECT tm.user_id, tm.role,
               COUNT(t.id) AS assigned_tasks,
               COUNT(t.id) FILTER (WHERE t.status = 'done') AS completed_tasks,
               COUNT(t.id) FILTER (WHERE t.status NOT IN ('done', 'cancelled')) AS active_tasks,
               COALESCE(SUM(t.story_points), 0) AS total_story_points
        FROM team_members tm
        LEFT JOIN tasks t ON t.assignee_id = tm.user_id
           AND t.sprint_id IN (
               SELECT s2.id FROM sprints s2
               WHERE s2.project_id = :projectId AND s2.status = 'active'
           )
        WHERE tm.team_id = :teamId AND tm.left_at IS NULL
        GROUP BY tm.user_id, tm.role
        """, nativeQuery = true)
    List<Object[]> findMemberWorkload(@Param("teamId") UUID teamId,
                                      @Param("projectId") UUID projectId);

    @Query(value = """
        SELECT COUNT(*) FROM tasks t
        JOIN team_members tm ON tm.user_id = t.assignee_id
        WHERE tm.team_id = :teamId
          AND tm.left_at IS NULL
          AND t.status = 'done'
          AND t.sprint_id IN (
              SELECT s.id FROM sprints s WHERE s.project_id = :projectId
          )
        """, nativeQuery = true)
    int countCompletedTasksForTeam(@Param("teamId") UUID teamId,
                                    @Param("projectId") UUID projectId);

    @Query(value = """
        SELECT COUNT(*) FROM tasks t
        JOIN team_members tm ON tm.user_id = t.assignee_id
        WHERE tm.team_id = :teamId
          AND tm.left_at IS NULL
          AND t.status NOT IN ('done', 'cancelled')
          AND t.sprint_id IN (
              SELECT s.id FROM sprints s WHERE s.project_id = :projectId
          )
        """, nativeQuery = true)
    int countActiveTasksForTeam(@Param("teamId") UUID teamId,
                                 @Param("projectId") UUID projectId);

    @Query(value = """
        SELECT COUNT(*) FROM tasks t
        JOIN team_members tm ON tm.user_id = t.assignee_id
        WHERE tm.team_id = :teamId
          AND tm.left_at IS NULL
          AND t.status = 'in_progress'
          AND t.started_at < :threshold
          AND t.sprint_id IN (
              SELECT s.id FROM sprints s WHERE s.project_id = :projectId
          )
        """, nativeQuery = true)
    int countOverdueTasksForTeam(@Param("teamId") UUID teamId,
                                  @Param("projectId") UUID projectId,
                                  @Param("threshold") java.time.Instant threshold);
}
