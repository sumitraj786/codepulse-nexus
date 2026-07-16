package com.codepulse.nexus.core.dto.response;

import java.util.UUID;

public record WorkloadResponse(
    UUID assigneeId,
    long activeTaskCount
) {}
