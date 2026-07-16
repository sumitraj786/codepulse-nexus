package com.codepulse.nexus.reporting.controller;

import com.codepulse.nexus.reporting.ReportingApplication;
import com.codepulse.nexus.reporting.config.TestAuditorConfig;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.context.annotation.Import;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.context.jdbc.Sql;
import org.springframework.test.web.servlet.MockMvc;

import java.util.UUID;

import static org.hamcrest.Matchers.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest(classes = ReportingApplication.class)
@Import(TestAuditorConfig.class)
@AutoConfigureMockMvc(addFilters = false)
@ActiveProfiles("test")
@Sql(scripts = "classpath:seed-data.sql", executionPhase = Sql.ExecutionPhase.BEFORE_TEST_CLASS)
class ReportControllerIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    private static final UUID PROJECT_ID = UUID.fromString("a1000000-0000-0000-0000-000000000001");
    private static final UUID SPRINT_ID = UUID.fromString("d1000000-0000-0000-0000-000000000001");
    private static final UUID TEAM_ID = UUID.fromString("b1000000-0000-0000-0000-000000000001");

    @Test
    void projectReport_shouldReturnReport() throws Exception {
        mockMvc.perform(get("/api/v1/reports/project/{id}", PROJECT_ID))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success", is(true)))
                .andExpect(jsonPath("$.data.projectId", is(PROJECT_ID.toString())))
                .andExpect(jsonPath("$.data.projectName", is("Test Project")))
                .andExpect(jsonPath("$.data.totalSprints", is(2)))
                .andExpect(jsonPath("$.data.totalTasks", is(greaterThan(0))))
                .andExpect(jsonPath("$.data.tasksByStatus", hasKey("done")))
                .andExpect(jsonPath("$.data.tasksByStatus", hasKey("in_progress")))
                .andExpect(jsonPath("$.data.sprintSummaries", hasSize(2)));
    }

    @Test
    void projectReport_withNonExistentId_shouldReturn404() throws Exception {
        mockMvc.perform(get("/api/v1/reports/project/{id}", UUID.randomUUID()))
                .andExpect(status().isNotFound());
    }

    @Test
    void sprintReport_shouldReturnReport() throws Exception {
        mockMvc.perform(get("/api/v1/reports/sprint/{id}", SPRINT_ID))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success", is(true)))
                .andExpect(jsonPath("$.data.sprintId", is(SPRINT_ID.toString())))
                .andExpect(jsonPath("$.data.sprintName", is("Sprint 1")))
                .andExpect(jsonPath("$.data.totalTasks", is(4)))
                .andExpect(jsonPath("$.data.completedTasks", is(3)))
                .andExpect(jsonPath("$.data.velocityActual", is(18)))
                .andExpect(jsonPath("$.data.totalStoryPoints", is(greaterThan(0))));
    }

    @Test
    void sprintReport_withNonExistentId_shouldReturn404() throws Exception {
        mockMvc.perform(get("/api/v1/reports/sprint/{id}", UUID.randomUUID()))
                .andExpect(status().isNotFound());
    }

    @Test
    void teamVelocity_shouldReturnReport() throws Exception {
        mockMvc.perform(get("/api/v1/reports/team/{id}/velocity", TEAM_ID))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success", is(true)))
                .andExpect(jsonPath("$.data.teamId", is(TEAM_ID.toString())))
                .andExpect(jsonPath("$.data.teamName", is("Alpha Team")))
                .andExpect(jsonPath("$.data.memberCount", is(greaterThan(0))))
                .andExpect(jsonPath("$.data.members", is(not(empty()))));
    }

    @Test
    void teamVelocity_withNonExistentId_shouldReturn404() throws Exception {
        mockMvc.perform(get("/api/v1/reports/team/{id}/velocity", UUID.randomUUID()))
                .andExpect(status().isNotFound());
    }

    @Test
    void projectPdf_shouldReturnPdf() throws Exception {
        mockMvc.perform(get("/api/v1/reports/project/{id}/pdf", PROJECT_ID))
                .andExpect(status().isOk())
                .andExpect(header().string("Content-Type", "application/pdf"))
                .andExpect(content().bytes(notNullValue()));
    }

    @Test
    void projectCsv_shouldReturnCsv() throws Exception {
        mockMvc.perform(get("/api/v1/reports/project/{id}/csv", PROJECT_ID))
                .andExpect(status().isOk())
                .andExpect(header().string("Content-Type", "text/plain"))
                .andExpect(content().string(containsString("Project Health Report")))
                .andExpect(content().string(containsString("Test Project")));
    }

    @Test
    void sprintPdf_shouldReturnPdf() throws Exception {
        mockMvc.perform(get("/api/v1/reports/sprint/{id}/pdf", SPRINT_ID))
                .andExpect(status().isOk())
                .andExpect(header().string("Content-Type", "application/pdf"))
                .andExpect(content().bytes(notNullValue()));
    }

    @Test
    void sprintCsv_shouldReturnCsv() throws Exception {
        mockMvc.perform(get("/api/v1/reports/sprint/{id}/csv", SPRINT_ID))
                .andExpect(status().isOk())
                .andExpect(header().string("Content-Type", "text/plain"))
                .andExpect(content().string(containsString("Sprint Report")))
                .andExpect(content().string(containsString("Sprint 1")));
    }

    @Test
    void riskTrend_shouldReturnSnapshots() throws Exception {
        mockMvc.perform(get("/api/v1/reports/risk/sprint/{entityId}", SPRINT_ID))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success", is(true)))
                .andExpect(jsonPath("$.data.entityId", is(SPRINT_ID.toString())))
                .andExpect(jsonPath("$.data.snapshots", is(notNullValue())));
    }
}
