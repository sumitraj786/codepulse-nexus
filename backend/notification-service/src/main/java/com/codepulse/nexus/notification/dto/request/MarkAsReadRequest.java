package com.codepulse.nexus.notification.dto.request;

import jakarta.validation.constraints.NotNull;
import java.util.List;
import java.util.UUID;

public record MarkAsReadRequest(
    @NotNull List<UUID> ids
) {}
