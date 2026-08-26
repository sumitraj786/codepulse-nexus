package com.codepulse.nexus.core.dto.response;

import java.time.Instant;
import java.util.List;
import java.util.UUID;

public record TeamResponse(
    UUID id,
    UUID projectId,
    String name,
    UUID leadUserId,
    String description,
    int memberCount,
    List<TeamMemberResponse> members,
    Instant createdAt
) {

    public record TeamMemberResponse(UUID id, UUID userId, String role, Instant joinedAt) {}
}
