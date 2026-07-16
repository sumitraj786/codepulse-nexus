package com.codepulse.nexus.core.repository;

import com.codepulse.nexus.core.entity.Sprint;
import com.codepulse.nexus.core.entity.enums.SprintStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface SprintRepository extends JpaRepository<Sprint, UUID> {

    List<Sprint> findByProjectIdOrderByStartDateAsc(UUID projectId);

    Optional<Sprint> findByIdAndProjectId(UUID id, UUID projectId);

    @Query("SELECT s FROM Sprint s WHERE s.project.id = :projectId AND s.status = 'active'")
    Optional<Sprint> findActiveSprintByProjectId(@Param("projectId") UUID projectId);

    @Query("SELECT COUNT(s) FROM Sprint s WHERE s.project.id = :projectId " +
           "AND s.status IN ('planned', 'active') " +
           "AND s.startDate <= :endDate AND s.endDate >= :startDate")
    int countOverlapping(@Param("projectId") UUID projectId,
                         @Param("startDate") LocalDate startDate,
                         @Param("endDate") LocalDate endDate);

    @Query("SELECT s FROM Sprint s WHERE s.project.id = :projectId " +
           "AND s.status IN ('planned', 'active')")
    List<Sprint> findActiveAndPlannedByProjectId(@Param("projectId") UUID projectId);

    int countByProjectIdAndStatusIn(UUID projectId, List<SprintStatus> statuses);
}
