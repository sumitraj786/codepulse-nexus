package com.codepulse.nexus.notification.dto.response;

import com.codepulse.nexus.notification.entity.enums.NotificationChannel;
import java.time.Instant;
import java.util.UUID;

public record NotificationResponse(
    UUID id,
    UUID userId,
    String title,
    String body,
    NotificationChannel channel,
    boolean isRead,
    Instant readAt,
    Instant createdAt
) {}
