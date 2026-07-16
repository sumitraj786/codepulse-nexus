package com.codepulse.nexus.core.repository;

import com.codepulse.nexus.core.entity.Task;
import com.codepulse.nexus.core.entity.enums.TaskStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.Instant;
import java.util.List;
import java.util.UUID;

@Repository
public interface TaskRepository extends JpaRepository<Task, UUID> {

    List<Task> findBySprintIdOrderByOrderIndexAsc(UUID sprintId);

    Page<Task> findBySprintId(UUID sprintId, Pageable pageable);

    List<Task> findByAssigneeId(UUID assigneeId);

    Page<Task> findByAssigneeId(UUID assigneeId, Pageable pageable);

    List<Task> findBySprintIdAndStatus(UUID sprintId, TaskStatus status);

    int countBySprintIdAndStatus(UUID sprintId, TaskStatus status);

    @Query("SELECT COUNT(t) FROM Task t WHERE t.sprint.project.id = :projectId " +
           "AND t.status = 'in_progress' AND t.startedAt < :threshold")
    int countOverdueByProjectId(@Param("projectId") UUID projectId,
                                @Param("threshold") Instant threshold);

    @Query("SELECT t.status, COUNT(t) FROM Task t WHERE t.sprint.project.id = :projectId " +
           "GROUP BY t.status")
    List<Object[]> countByStatusForProject(@Param("projectId") UUID projectId);

    @Query("SELECT t.assigneeId, COUNT(t) FROM Task t WHERE t.sprint.id = :sprintId " +
           "AND t.status NOT IN ('done', 'cancelled') GROUP BY t.assigneeId")
    List<Object[]> countActiveByAssignee(@Param("sprintId") UUID sprintId);

    boolean existsByIdNotAndSprintIdAndStatus(UUID id, UUID sprintId, TaskStatus status);
}
