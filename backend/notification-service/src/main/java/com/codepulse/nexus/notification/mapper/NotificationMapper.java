package com.codepulse.nexus.notification.mapper;

import com.codepulse.nexus.notification.dto.request.CreateNotificationRequest;
import com.codepulse.nexus.notification.dto.response.NotificationResponse;
import com.codepulse.nexus.notification.entity.Notification;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;

@Mapper(config = NotificationMapperConfig.class)
public interface NotificationMapper {

    @Mapping(target = "id", ignore = true)
    @Mapping(target = "isRead", constant = "false")
    @Mapping(target = "readAt", ignore = true)
    @Mapping(target = "createdAt", ignore = true)
    Notification toEntity(CreateNotificationRequest request);

    NotificationResponse toResponse(Notification notification);
}
