package com.codepulse.nexus.notification.service;

import com.codepulse.nexus.notification.dto.request.CreateNotificationRequest;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.amqp.rabbit.core.RabbitTemplate;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

@Service
public class NotificationPublisher {

    private static final Logger log = LoggerFactory.getLogger(NotificationPublisher.class);

    private final RabbitTemplate rabbitTemplate;

    @Value("${notification.rabbitmq.exchange:notification.exchange}")
    private String exchange;

    @Value("${notification.rabbitmq.routing-key:notification.created}")
    private String routingKey;

    public NotificationPublisher(RabbitTemplate rabbitTemplate) {
        this.rabbitTemplate = rabbitTemplate;
    }

    public void publishNotification(CreateNotificationRequest request) {
        try {
            rabbitTemplate.convertAndSend(exchange, routingKey, request);
            log.debug("Notification event published to exchange {}: {}", exchange, routingKey);
        } catch (Exception e) {
            log.error("Failed to publish notification event: {}", e.getMessage());
        }
    }
}
