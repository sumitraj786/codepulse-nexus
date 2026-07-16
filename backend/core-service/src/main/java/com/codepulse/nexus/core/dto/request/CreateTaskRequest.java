package com.codepulse.nexus.core.dto.request;

import com.codepulse.nexus.core.entity.enums.Priority;
import com.codepulse.nexus.core.entity.enums.TaskType;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;
import java.util.UUID;

public record CreateTaskRequest(
    @NotNull UUID sprintId,
    UUID parentTaskId,
    UUID assigneeId,
    @NotBlank @Size(max = 500) String title,
    @Size(max = 10000) String description,
    TaskType type,
    Priority priority,
    @Positive Integer storyPoints,
    @NotNull Integer orderIndex
) {}
