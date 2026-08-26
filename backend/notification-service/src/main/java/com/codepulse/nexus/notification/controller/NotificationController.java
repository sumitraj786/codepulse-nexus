package com.codepulse.nexus.notification.controller;

import com.codepulse.nexus.common.dto.ApiResponse;
import com.codepulse.nexus.common.dto.pagination.PageResponseDto;
import com.codepulse.nexus.common.util.SecurityUtils;
import com.codepulse.nexus.notification.dto.request.CreateNotificationRequest;
import com.codepulse.nexus.notification.dto.request.MarkAsReadRequest;
import com.codepulse.nexus.notification.dto.response.NotificationResponse;
import com.codepulse.nexus.notification.service.NotificationService;
import com.codepulse.nexus.notification.service.NotificationPublisher;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/notifications")
@Tag(name = "Notifications", description = "In-app notification management")
public class NotificationController {

    private final NotificationService notificationService;
    private final NotificationPublisher notificationPublisher;

    public NotificationController(NotificationService notificationService,
                                  NotificationPublisher notificationPublisher) {
        this.notificationService = notificationService;
        this.notificationPublisher = notificationPublisher;
    }

    @GetMapping
    @Operation(summary = "List notifications for the authenticated user")
    public ResponseEntity<ApiResponse<PageResponseDto<NotificationResponse>>> findAll(
            @PageableDefault(size = 20, sort = "createdAt", direction = Sort.Direction.DESC) Pageable pageable) {
        UUID userId = SecurityUtils.requireCurrentUserId();
        return ResponseEntity.ok(ApiResponse.success(notificationService.findByUserId(userId, pageable)));
    }

    @GetMapping("/unread")
    @Operation(summary = "List unread notifications")
    public ResponseEntity<ApiResponse<Map<String, Object>>> findUnread() {
        UUID userId = SecurityUtils.requireCurrentUserId();
        List<NotificationResponse> unread = notificationService.findUnreadByUserId(userId);
        long count = notificationService.countUnread(userId);
        return ResponseEntity.ok(ApiResponse.success(Map.of(
                "notifications", unread,
                "totalUnread", count
        )));
    }

    @PatchMapping("/{id}/read")
    @Operation(summary = "Mark a single notification as read")
    @ApiResponses({
        @ApiResponse(responseCode = "200", description = "Notification marked as read"),
        @ApiResponse(responseCode = "404", description = "Notification not found")
    })
    public ResponseEntity<ApiResponse<Void>> markAsRead(@PathVariable UUID id) {
        notificationService.markAsRead(id);
        return ResponseEntity.ok(ApiResponse.successMessage("Notification marked as read"));
    }

    @PatchMapping("/read-all")
    @Operation(summary = "Mark all notifications as read for the authenticated user")
    public ResponseEntity<ApiResponse<Void>> markAllAsRead() {
        UUID userId = SecurityUtils.requireCurrentUserId();
        notificationService.markAllAsRead(userId);
        return ResponseEntity.ok(ApiResponse.successMessage("All notifications marked as read"));
    }

    @PostMapping
    @Operation(summary = "Create a new notification (internal use)")
    @ApiResponses({
        @ApiResponse(responseCode = "201", description = "Notification created")
    })
    public ResponseEntity<ApiResponse<NotificationResponse>> create(
            @Valid @RequestBody CreateNotificationRequest request) {
        NotificationResponse response = notificationService.create(request);
        notificationPublisher.publishNotification(request);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success("Notification created", response));
    }
}
