package com.codepulse.nexus.core.repository;

import com.codepulse.nexus.core.entity.Project;
import com.codepulse.nexus.core.entity.enums.ProjectStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface ProjectRepository extends JpaRepository<Project, UUID> {

    Optional<Project> findByNameIgnoreCase(String name);

    boolean existsByNameIgnoreCase(String name);

    List<Project> findByStatusOrderByUpdatedAtDesc(ProjectStatus status);

    List<Project> findAllByOrderByUpdatedAtDesc();
}
