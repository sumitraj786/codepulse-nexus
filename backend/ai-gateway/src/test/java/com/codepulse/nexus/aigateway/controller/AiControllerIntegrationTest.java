package com.codepulse.nexus.aigateway.controller;

import com.codepulse.nexus.aigateway.AiGatewayApplication;
import com.codepulse.nexus.common.dto.UserPrincipal;
import com.fasterxml.jackson.databind.ObjectMapper;
import okhttp3.mockwebserver.MockResponse;
import okhttp3.mockwebserver.MockWebServer;
import org.junit.jupiter.api.AfterAll;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.context.DynamicPropertyRegistry;
import org.springframework.test.context.DynamicPropertySource;
import org.springframework.test.web.servlet.MockMvc;

import java.io.IOException;
import java.util.List;
import java.util.Map;
import java.util.UUID;

import static org.hamcrest.Matchers.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest(classes = AiGatewayApplication.class)
@AutoConfigureMockMvc(addFilters = false)
@ActiveProfiles("test")
class AiControllerIntegrationTest {

    private static MockWebServer mockFastApi;

    @DynamicPropertySource
    static void configureFastApiUrl(DynamicPropertyRegistry registry) throws IOException {
        mockFastApi = new MockWebServer();
        mockFastApi.start();
        registry.add("ai.fastapi.base-url", () -> "http://localhost:" + mockFastApi.getPort());
    }

    @Autowired
    private MockMvc mockMvc;

    private final ObjectMapper objectMapper = new ObjectMapper();

    @BeforeEach
    void setUp() {
        SecurityContextHolder.getContext().setAuthentication(
                new UsernamePasswordAuthenticationToken(
                        new UserPrincipal(UUID.randomUUID(), "admin@codepulse.io", "Admin", "admin"),
                        null, List.of()));
    }

    @AfterAll
    static void tearDownAll() throws IOException {
        if (mockFastApi != null) {
            mockFastApi.shutdown();
        }
    }

    @AfterEach
    void tearDown() {
        SecurityContextHolder.clearContext();
    }

    @Test
    void predictSprintRisk_shouldReturnPrediction() throws Exception {
        mockFastApi.enqueue(new MockResponse()
                .setResponseCode(200)
                .setBody(objectMapper.writeValueAsString(Map.of(
                        "predictionId", UUID.randomUUID().toString(),
                        "entityId", "a1000000-0000-0000-0000-000000000001",
                        "entityType", "sprint",
                        "riskScore", 35.5,
                        "delayProbability", 22.0,
                        "burnoutRisk", 15.0,
                        "velocityDeviation", -8.2,
                        "recommendedAction", "Increase code review bandwidth",
                        "modelVersion", "v2.1",
                        "predictedAt", "2026-06-21T12:00:00Z"
                )))
                .setHeader("Content-Type", "application/json"));

        mockMvc.perform(get("/api/v1/ai/risk/sprint/{id}",
                        "a1000000-0000-0000-0000-000000000001"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success", is(true)))
                .andExpect(jsonPath("$.data.riskLevel", is("low")))
                .andExpect(jsonPath("$.data.recommendedAction", is("Increase code review bandwidth")));
    }

    @Test
    void predictSprintRisk_whenFastApiDown_shouldReturnFallback() throws Exception {
        // Don't enqueue any response — connection refused / timeout

        mockMvc.perform(get("/api/v1/ai/risk/sprint/{id}",
                        "a1000000-0000-0000-0000-000000000001"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success", is(true)))
                .andExpect(jsonPath("$.data.riskLevel", is("unknown")))
                .andExpect(jsonPath("$.data.riskScore", is(nullValue())))
                .andExpect(jsonPath("$.data.sprintId", is(notNullValue())));
    }

    @Test
    void predictTaskDelay_shouldReturnPrediction() throws Exception {
        mockFastApi.enqueue(new MockResponse()
                .setResponseCode(200)
                .setBody(objectMapper.writeValueAsString(Map.of(
                        "predictionId", UUID.randomUUID().toString(),
                        "entityId", "b1000000-0000-0000-0000-000000000001",
                        "entityType", "task",
                        "riskScore", 72.0,
                        "delayProbability", 65.0,
                        "velocityDeviation", -15.0,
                        "recommendedAction", "Unblock by EOD",
                        "modelVersion", "v2.1",
                        "predictedAt", "2026-06-21T12:00:00Z"
                )))
                .setHeader("Content-Type", "application/json"));

        mockMvc.perform(get("/api/v1/ai/risk/task/{id}",
                        "b1000000-0000-0000-0000-000000000001"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success", is(true)))
                .andExpect(jsonPath("$.data.riskLevel", is("high")))
                .andExpect(jsonPath("$.data.delayProbability", is(65.0)));
    }

    @Test
    void predictBurnoutRisk_shouldReturnPrediction() throws Exception {
        mockFastApi.enqueue(new MockResponse()
                .setResponseCode(200)
                .setBody(objectMapper.writeValueAsString(Map.of(
                        "predictionId", UUID.randomUUID().toString(),
                        "entityId", "c1000000-0000-0000-0000-000000000001",
                        "entityType", "team",
                        "burnoutRisk", 82.0,
                        "recommendedAction", "Reduce workload for 2 members",
                        "modelVersion", "v1.5",
                        "predictedAt", "2026-06-21T12:00:00Z"
                )))
                .setHeader("Content-Type", "application/json"));

        mockMvc.perform(get("/api/v1/ai/risk/team/{id}",
                        "c1000000-0000-0000-0000-000000000001"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success", is(true)))
                .andExpect(jsonPath("$.data.burnoutRisk", is(82.0)))
                .andExpect(jsonPath("$.data.riskLevel", is("high")));
    }

    @Test
    void getSprintRecommendations_shouldReturnList() throws Exception {
        mockFastApi.enqueue(new MockResponse()
                .setResponseCode(200)
                .setBody(objectMapper.writeValueAsString(List.of(
                        Map.of("priority", "high", "category", "risk", "message", "Unblock task X"),
                        Map.of("priority", "medium", "category", "workload", "message", "Reassign Y")
                )))
                .setHeader("Content-Type", "application/json"));

        mockMvc.perform(get("/api/v1/ai/recommendations/sprint/{id}",
                        "a1000000-0000-0000-0000-000000000001"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success", is(true)))
                .andExpect(jsonPath("$.data.recommendations", hasSize(2)))
                .andExpect(jsonPath("$.data.recommendations[0].priority", is("high")))
                .andExpect(jsonPath("$.data.recommendations[1].category", is("workload")));
    }

    @Test
    void triggerTraining_shouldReturn202() throws Exception {
        mockFastApi.enqueue(new MockResponse().setResponseCode(200));

        mockMvc.perform(post("/api/v1/ai/train/trigger"))
                .andExpect(status().isAccepted())
                .andExpect(jsonPath("$.success", is(true)));
    }
}
