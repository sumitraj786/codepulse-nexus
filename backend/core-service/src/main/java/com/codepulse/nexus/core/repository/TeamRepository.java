package com.codepulse.nexus.core.repository;

import com.codepulse.nexus.core.entity.Team;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;

@Repository
public interface TeamRepository extends JpaRepository<Team, UUID> {

    List<Team> findByProjectIdOrderByNameAsc(UUID projectId);
}
