package com.codepulse.nexus.notification.service;

import com.codepulse.nexus.common.dto.pagination.PageResponseDto;
import com.codepulse.nexus.common.exception.ResourceNotFoundException;
import com.codepulse.nexus.notification.dto.request.CreateNotificationRequest;
import com.codepulse.nexus.notification.dto.response.NotificationResponse;
import com.codepulse.nexus.notification.entity.Notification;
import com.codepulse.nexus.notification.mapper.NotificationMapper;
import com.codepulse.nexus.notification.repository.NotificationRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;

@Service
@Transactional(readOnly = true)
public class NotificationService {

    private static final Logger log = LoggerFactory.getLogger(NotificationService.class);

    private final NotificationRepository notificationRepository;
    private final NotificationMapper notificationMapper;

    public NotificationService(NotificationRepository notificationRepository,
                               NotificationMapper notificationMapper) {
        this.notificationRepository = notificationRepository;
        this.notificationMapper = notificationMapper;
    }

    public PageResponseDto<NotificationResponse> findByUserId(UUID userId, Pageable pageable) {
        Page<Notification> page = notificationRepository.findByUserIdOrderByCreatedAtDesc(userId, pageable);
        return PageResponseDto.from(page.map(notificationMapper::toResponse));
    }

    public List<NotificationResponse> findUnreadByUserId(UUID userId) {
        return notificationRepository.findByUserIdAndIsReadFalseOrderByCreatedAtDesc(userId)
                .stream().map(notificationMapper::toResponse).toList();
    }

    public long countUnread(UUID userId) {
        return notificationRepository.countByUserIdAndIsReadFalse(userId);
    }

    @Transactional
    public NotificationResponse create(CreateNotificationRequest request) {
        Notification notification = notificationMapper.toEntity(request);
        notification = notificationRepository.save(notification);
        log.info("Notification created for user {}: {}", request.userId(), notification.getId());
        return notificationMapper.toResponse(notification);
    }

    @Transactional
    public void markAsRead(UUID notificationId) {
        Notification notification = notificationRepository.findById(notificationId)
                .orElseThrow(() -> new ResourceNotFoundException("Notification", notificationId));
        notification.markAsRead();
        notificationRepository.save(notification);
        log.debug("Notification marked as read: {}", notificationId);
    }

    @Transactional
    public void markAsRead(UUID userId, List<UUID> ids) {
        int updated = notificationRepository.markAsRead(ids);
        log.debug("{} notifications marked as read for user {}", updated, userId);
    }

    @Transactional
    public void markAllAsRead(UUID userId) {
        int updated = notificationRepository.markAllAsRead(userId);
        log.debug("All {} unread notifications marked as read for user {}", updated, userId);
    }

    @Transactional
    public void delete(UUID id) {
        if (!notificationRepository.existsById(id)) {
            throw new ResourceNotFoundException("Notification", id);
        }
        notificationRepository.deleteById(id);
        log.info("Notification deleted: {}", id);
    }
}
