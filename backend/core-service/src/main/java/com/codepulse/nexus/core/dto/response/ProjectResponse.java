package com.codepulse.nexus.core.dto.response;

import com.codepulse.nexus.core.entity.enums.ProjectStatus;
import java.time.Instant;
import java.time.LocalDate;
import java.util.UUID;

public record ProjectResponse(
    UUID id,
    String name,
    String description,
    String repositoryUrl,
    ProjectStatus status,
    LocalDate startDate,
    LocalDate endDate,
    Instant createdAt,
    Instant updatedAt,
    UUID createdBy
) {}
