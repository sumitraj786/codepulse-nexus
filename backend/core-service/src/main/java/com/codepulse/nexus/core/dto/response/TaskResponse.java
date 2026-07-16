package com.codepulse.nexus.core.dto.response;

import com.codepulse.nexus.core.entity.enums.Priority;
import com.codepulse.nexus.core.entity.enums.ReviewStatus;
import com.codepulse.nexus.core.entity.enums.TaskStatus;
import com.codepulse.nexus.core.entity.enums.TaskType;
import java.time.Instant;
import java.util.List;
import java.util.UUID;

public record TaskResponse(
    UUID id,
    UUID sprintId,
    UUID parentTaskId,
    UUID assigneeId,
    String title,
    String description,
    TaskType type,
    TaskStatus status,
    Priority priority,
    Integer storyPoints,
    Integer orderIndex,
    ReviewStatus reviewStatus,
    String prUrl,
    boolean blocked,
    String blockedReason,
    Instant startedAt,
    Instant completedAt,
    Instant createdAt,
    UUID createdBy,
    List<UUID> dependencyIds
) {}
