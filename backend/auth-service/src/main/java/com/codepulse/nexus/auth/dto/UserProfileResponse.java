package com.codepulse.nexus.auth.dto;

import com.codepulse.nexus.auth.entity.User;
import java.time.Instant;
import java.util.UUID;

public record UserProfileResponse(
    UUID id,
    String email,
    String name,
    String avatarUrl,
    String role,
    boolean isActive,
    Instant createdAt
) {

    public static UserProfileResponse from(User user) {
        return new UserProfileResponse(
            user.getId(),
            user.getEmail(),
            user.getName(),
            user.getAvatarUrl(),
            user.getRole().name(),
            user.getIsActive(),
            user.getCreatedAt()
        );
    }
}
