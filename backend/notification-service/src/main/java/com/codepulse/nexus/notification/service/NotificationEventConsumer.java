package com.codepulse.nexus.notification.service;

import com.codepulse.nexus.notification.dto.request.CreateNotificationRequest;
import com.codepulse.nexus.notification.entity.Notification;
import com.codepulse.nexus.notification.entity.enums.NotificationChannel;
import com.codepulse.nexus.notification.mapper.NotificationMapper;
import com.codepulse.nexus.notification.repository.NotificationRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.amqp.rabbit.annotation.RabbitListener;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

@Component
public class NotificationEventConsumer {

    private static final Logger log = LoggerFactory.getLogger(NotificationEventConsumer.class);

    private final NotificationRepository notificationRepository;
    private final NotificationMapper notificationMapper;
    private final EmailNotificationService emailNotificationService;

    public NotificationEventConsumer(NotificationRepository notificationRepository,
                                     NotificationMapper notificationMapper,
                                     EmailNotificationService emailNotificationService) {
        this.notificationRepository = notificationRepository;
        this.notificationMapper = notificationMapper;
        this.emailNotificationService = emailNotificationService;
    }

    @RabbitListener(queues = "${notification.rabbitmq.queue:notification.queue}")
    @Transactional
    public void handleNotificationCreated(CreateNotificationRequest request) {
        log.debug("Consumed notification event for user {}", request.userId());

        Notification notification = notificationMapper.toEntity(request);
        notification = notificationRepository.save(notification);

        if (request.channel() == NotificationChannel.email
                || request.channel() == NotificationChannel.webhook) {
            emailNotificationService.sendNotificationEmail(notification, resolveEmail(request.userId()));
        }
    }

    private String resolveEmail(UUID userId) {
        return userId + "@codepulse.io";
    }
}
