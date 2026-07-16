package com.codepulse.nexus.notification.controller;

import com.codepulse.nexus.common.dto.UserPrincipal;
import com.codepulse.nexus.notification.NotificationApplication;
import com.codepulse.nexus.notification.config.TestAuditorConfig;
import com.jayway.jsonpath.JsonPath;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.context.annotation.Import;
import org.springframework.http.MediaType;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

import java.util.List;
import java.util.UUID;

import static org.hamcrest.Matchers.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest(classes = NotificationApplication.class)
@Import(TestAuditorConfig.class)
@AutoConfigureMockMvc(addFilters = false)
@ActiveProfiles("test")
class NotificationControllerIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    private UUID testUserId;
    private UUID notificationId;

    @BeforeEach
    void setUp() throws Exception {
        testUserId = UUID.fromString("a1000000-0000-0000-0000-000000000003");

        SecurityContextHolder.getContext().setAuthentication(
                new UsernamePasswordAuthenticationToken(
                        new UserPrincipal(testUserId, "test@codepulse.io", "Test User", "DEVELOPER"),
                        null,
                        List.of()
                )
        );

        MvcResult result = mockMvc.perform(post("/api/v1/notifications")
                .contentType(MediaType.APPLICATION_JSON)
                .content("""
                        {
                            "userId": "%s",
                            "title": "Test notification",
                            "body": "This is a test notification body",
                            "channel": "in_app"
                        }
                        """.formatted(testUserId)))
                .andExpect(status().isCreated())
                .andReturn();

        notificationId = UUID.fromString(JsonPath.read(
                result.getResponse().getContentAsString(), "$.data.id"));
    }

    @AfterEach
    void tearDown() {
        SecurityContextHolder.clearContext();
    }

    @Test
    void createNotification_shouldReturn201() throws Exception {
        mockMvc.perform(post("/api/v1/notifications")
                .contentType(MediaType.APPLICATION_JSON)
                .content("""
                        {
                            "userId": "%s",
                            "title": "New notification %s",
                            "body": "Notification body text",
                            "channel": "email"
                        }
                        """.formatted(testUserId, UUID.randomUUID().toString().substring(0, 8))))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.success", is(true)))
                .andExpect(jsonPath("$.data.title", startsWith("New notification")))
                .andExpect(jsonPath("$.data.channel", is("email")));
    }

    @Test
    void findAll_shouldReturnPage() throws Exception {
        mockMvc.perform(get("/api/v1/notifications")
                .param("size", "10"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success", is(true)))
                .andExpect(jsonPath("$.data.content", is(not(empty()))))
                .andExpect(jsonPath("$.data.totalElements", is(greaterThanOrEqualTo(1))));
    }

    @Test
    void findUnread_shouldReturnUnreadList() throws Exception {
        mockMvc.perform(get("/api/v1/notifications/unread"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success", is(true)))
                .andExpect(jsonPath("$.data.notifications", is(not(empty()))))
                .andExpect(jsonPath("$.data.totalUnread", is(greaterThanOrEqualTo(1))));
    }

    @Test
    void markAsRead_shouldSucceed() throws Exception {
        mockMvc.perform(patch("/api/v1/notifications/{id}/read", notificationId))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success", is(true)));
    }

    @Test
    void markAsRead_withInvalidId_shouldReturn404() throws Exception {
        mockMvc.perform(patch("/api/v1/notifications/{id}/read", UUID.randomUUID()))
                .andExpect(status().isNotFound());
    }

    @Test
    void markAllAsRead_shouldSucceed() throws Exception {
        mockMvc.perform(patch("/api/v1/notifications/read-all"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success", is(true)));

        mockMvc.perform(get("/api/v1/notifications/unread"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.totalUnread", is(0)));
    }

    @Test
    void createNotification_withEmptyTitle_shouldReturn400() throws Exception {
        mockMvc.perform(post("/api/v1/notifications")
                .contentType(MediaType.APPLICATION_JSON)
                .content("""
                        {
                            "userId": "%s",
                            "title": "",
                            "channel": "in_app"
                        }
                        """.formatted(testUserId)))
                .andExpect(status().isBadRequest());
    }

    @Test
    void createNotification_withNullUserId_shouldReturn400() throws Exception {
        mockMvc.perform(post("/api/v1/notifications")
                .contentType(MediaType.APPLICATION_JSON)
                .content("""
                        {
                            "title": "Missing userId",
                            "channel": "in_app"
                        }
                        """))
                .andExpect(status().isBadRequest());
    }
}
