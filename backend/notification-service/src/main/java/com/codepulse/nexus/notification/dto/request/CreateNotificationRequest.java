package com.codepulse.nexus.notification.dto.request;

import com.codepulse.nexus.notification.entity.enums.NotificationChannel;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.util.UUID;

public record CreateNotificationRequest(
    @NotNull UUID userId,
    @NotBlank @Size(max = 300) String title,
    @Size(max = 10000) String body,
    NotificationChannel channel
) {}
