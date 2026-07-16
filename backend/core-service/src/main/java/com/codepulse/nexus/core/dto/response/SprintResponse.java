package com.codepulse.nexus.core.dto.response;

import com.codepulse.nexus.core.entity.enums.SprintStatus;
import java.time.Instant;
import java.time.LocalDate;
import java.util.UUID;

public record SprintResponse(
    UUID id,
    UUID projectId,
    String name,
    String goal,
    SprintStatus status,
    LocalDate startDate,
    LocalDate endDate,
    Integer velocityPlanned,
    Integer velocityActual,
    int taskCount,
    int completedTaskCount,
    String retrospective,
    Instant createdAt,
    UUID createdBy
) {}
