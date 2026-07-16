package com.codepulse.nexus.core.dto.request;

import com.codepulse.nexus.core.entity.enums.TaskStatus;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record UpdateTaskStatusRequest(
    @NotNull TaskStatus status,
    @Size(max = 500) String blockedReason
) {}
