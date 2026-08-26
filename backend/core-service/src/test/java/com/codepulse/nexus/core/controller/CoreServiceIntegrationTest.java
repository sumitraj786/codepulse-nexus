package com.codepulse.nexus.core.controller;

import com.codepulse.nexus.core.CoreApplication;
import com.codepulse.nexus.core.config.TestAuditorConfig;
import com.jayway.jsonpath.JsonPath;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.context.annotation.Import;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

import java.util.UUID;

import static org.hamcrest.Matchers.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest(classes = CoreApplication.class)
@Import(TestAuditorConfig.class)
@AutoConfigureMockMvc(addFilters = false)
@ActiveProfiles("test")
class CoreServiceIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    private UUID projectId;
    private String projectName;
    private UUID sprintId;

    @BeforeEach
    void setUp() throws Exception {
        projectName = "Test Project " + UUID.randomUUID().toString().substring(0, 8);

        // Create project
        MvcResult projectResult = mockMvc.perform(post("/api/v1/projects")
                .contentType(MediaType.APPLICATION_JSON)
                .content("""
                        {
                            "name": "%s",
                            "description": "Integration test project"
                        }
                        """.formatted(projectName)))
                .andExpect(status().isCreated())
                .andReturn();

        String body = projectResult.getResponse().getContentAsString();
        projectId = UUID.fromString(JsonPath.read(body, "$.data.id"));
    }

    // ==================== Projects ====================

    @Test
    void createProject_shouldReturn201() throws Exception {
        mockMvc.perform(post("/api/v1/projects")
                .contentType(MediaType.APPLICATION_JSON)
                .content("""
                        {
                            "name": "New Project %s",
                            "description": "A brand new project"
                        }
                        """.formatted(UUID.randomUUID().toString().substring(0, 8))))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.success", is(true)))
                .andExpect(jsonPath("$.data.name", startsWith("New Project")))
                .andExpect(jsonPath("$.data.status", is("active")));
    }

    @Test
    void createProject_withDuplicateName_shouldReturn409() throws Exception {
        mockMvc.perform(post("/api/v1/projects")
                .contentType(MediaType.APPLICATION_JSON)
                .content("""
                        {
                            "name": "%s"
                        }
                        """.formatted(projectName)))
                .andExpect(status().isConflict());
    }

    @Test
    void getProjectById_shouldReturn200() throws Exception {
        mockMvc.perform(get("/api/v1/projects/{id}", projectId))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success", is(true)))
                .andExpect(jsonPath("$.data.id", is(projectId.toString())))
                .andExpect(jsonPath("$.data.name", is(projectName)));
    }

    @Test
    void getProjectById_withInvalidId_shouldReturn404() throws Exception {
        mockMvc.perform(get("/api/v1/projects/{id}", UUID.randomUUID()))
                .andExpect(status().isNotFound());
    }

    @Test
    void listProjects_shouldReturnPage() throws Exception {
        mockMvc.perform(get("/api/v1/projects")
                .param("size", "10"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success", is(true)))
                .andExpect(jsonPath("$.data.content", is(not(empty()))))
                .andExpect(jsonPath("$.data.totalElements", is(greaterThanOrEqualTo(1))));
    }

    @Test
    void listActiveProjects_shouldReturnList() throws Exception {
        mockMvc.perform(get("/api/v1/projects/active"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success", is(true)))
                .andExpect(jsonPath("$.data", is(not(empty()))));
    }

    @Test
    void updateProject_shouldReturn200() throws Exception {
        mockMvc.perform(put("/api/v1/projects/{id}", projectId)
                .contentType(MediaType.APPLICATION_JSON)
                .content("""
                        {
                            "name": "%s-updated",
                            "description": "Updated description"
                        }
                        """.formatted(projectName)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success", is(true)))
                .andExpect(jsonPath("$.data.name", is(projectName + "-updated")));
    }

    @Test
    void deleteProject_shouldReturn204() throws Exception {
        // Create a temporary project to delete
        MvcResult result = mockMvc.perform(post("/api/v1/projects")
                .contentType(MediaType.APPLICATION_JSON)
                .content("""
                        {
                            "name": "Temp Project %s"
                        }
                        """.formatted(UUID.randomUUID().toString().substring(0, 8))))
                .andExpect(status().isCreated())
                .andReturn();

        String tempId = JsonPath.read(result.getResponse().getContentAsString(), "$.data.id");

        mockMvc.perform(delete("/api/v1/projects/{id}", tempId))
                .andExpect(status().isNoContent());

        mockMvc.perform(get("/api/v1/projects/{id}", tempId))
                .andExpect(status().isNotFound());
    }

    // ==================== Sprints ====================

    @Test
    void createSprint_shouldReturn201() throws Exception {
        MvcResult result = mockMvc.perform(post("/api/v1/projects/{projectId}/sprints", projectId)
                .contentType(MediaType.APPLICATION_JSON)
                .content("""
                        {
                            "projectId": "%s",
                            "name": "Sprint 1",
                            "startDate": "2026-07-01",
                            "endDate": "2026-07-14",
                            "velocityPlanned": 20
                        }
                        """.formatted(projectId)))
                .andExpect(status().isCreated())
                .andReturn();

        sprintId = UUID.fromString(JsonPath.read(result.getResponse().getContentAsString(), "$.data.id"));
    }

    @Test
    void getSprintById_shouldReturn200() throws Exception {
        createSprint_shouldReturn201();

        mockMvc.perform(get("/api/v1/projects/{projectId}/sprints/{id}", projectId, sprintId))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success", is(true)))
                .andExpect(jsonPath("$.data.name", is("Sprint 1")));
    }

    @Test
    void createSprint_withOverlappingDates_shouldReturn400() throws Exception {
        mockMvc.perform(post("/api/v1/projects/{projectId}/sprints", projectId)
                .contentType(MediaType.APPLICATION_JSON)
                .content("""
                        {
                            "projectId": "%s",
                            "name": "Sprint Overlap",
                            "startDate": "2026-07-01",
                            "endDate": "2026-07-14",
                            "velocityPlanned": 10
                        }
                        """.formatted(projectId)))
                .andExpect(status().isCreated());

        mockMvc.perform(post("/api/v1/projects/{projectId}/sprints", projectId)
                .contentType(MediaType.APPLICATION_JSON)
                .content("""
                        {
                            "projectId": "%s",
                            "name": "Sprint Overlap 2",
                            "startDate": "2026-07-07",
                            "endDate": "2026-07-21",
                            "velocityPlanned": 10
                        }
                        """.formatted(projectId)))
                .andExpect(status().isBadRequest());
    }

    @Test
    void startAndCompleteSprint_shouldTransition() throws Exception {
        createSprint_shouldReturn201();

        // Start sprint
        mockMvc.perform(post("/api/v1/sprints/{sprintId}/start", sprintId)
                .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk());

        // Complete sprint
        mockMvc.perform(post("/api/v1/sprints/{sprintId}/complete", sprintId)
                .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk());
    }

    @Test
    void startAlreadyStartedSprint_shouldReturn400() throws Exception {
        createSprint_shouldReturn201();

        mockMvc.perform(post("/api/v1/sprints/{sprintId}/start", sprintId))
                .andExpect(status().isOk());

        mockMvc.perform(post("/api/v1/sprints/{sprintId}/start", sprintId))
                .andExpect(status().isBadRequest());
    }

    // ==================== Teams ====================

    @Test
    void createTeam_shouldReturn201() throws Exception {
        mockMvc.perform(post("/api/v1/projects/{projectId}/teams", projectId)
                .contentType(MediaType.APPLICATION_JSON)
                .content("""
                        {
                            "projectId": "%s",
                            "name": "Alpha Team",
                            "description": "Frontend team"
                        }
                        """.formatted(projectId)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.success", is(true)))
                .andExpect(jsonPath("$.data.name", is("Alpha Team")));
    }

    @Test
    void addTeamMember_shouldReturn201() throws Exception {
        // Create team
        MvcResult teamResult = mockMvc.perform(post("/api/v1/projects/{projectId}/teams", projectId)
                .contentType(MediaType.APPLICATION_JSON)
                .content("""
                        {
                            "projectId": "%s",
                            "name": "Beta Team"
                        }
                        """.formatted(projectId)))
                .andExpect(status().isCreated())
                .andReturn();

        String teamId = JsonPath.read(teamResult.getResponse().getContentAsString(), "$.data.id");

        UUID userId = UUID.randomUUID();
        mockMvc.perform(post("/api/v1/projects/{projectId}/teams/{teamId}/members/{userId}",
                        projectId, teamId, userId)
                .contentType(MediaType.APPLICATION_JSON)
                .content("\"developer\""))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.success", is(true)))
                .andExpect(jsonPath("$.data.userId", is(userId.toString())));
    }

    // ==================== Tasks ====================

    @Test
    void createTask_shouldReturn201() throws Exception {
        createSprint_shouldReturn201();

        mockMvc.perform(post("/api/v1/sprints/{sprintId}/tasks", sprintId)
                .contentType(MediaType.APPLICATION_JSON)
                .content("""
                        {
                            "sprintId": "%s",
                            "title": "Implement login page",
                            "type": "task",
                            "priority": "high",
                            "storyPoints": 5,
                            "orderIndex": 1
                        }
                        """.formatted(sprintId)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.success", is(true)))
                .andExpect(jsonPath("$.data.title", is("Implement login page")))
                .andExpect(jsonPath("$.data.status", is("backlog")));
    }

    @Test
    void updateTaskStatus_shouldTransition() throws Exception {
        createSprint_shouldReturn201();

        MvcResult taskResult = mockMvc.perform(post("/api/v1/sprints/{sprintId}/tasks", sprintId)
                .contentType(MediaType.APPLICATION_JSON)
                .content("""
                        {
                            "sprintId": "%s",
                            "title": "Task with status transition",
                            "orderIndex": 1
                        }
                        """.formatted(sprintId)))
                .andExpect(status().isCreated())
                .andReturn();

        String taskId = JsonPath.read(taskResult.getResponse().getContentAsString(), "$.data.id");

        // backlog -> todo
        mockMvc.perform(patch("/api/v1/sprints/{sprintId}/tasks/{taskId}/status", sprintId, taskId)
                .contentType(MediaType.APPLICATION_JSON)
                .content("""
                        {
                            "status": "todo"
                        }
                        """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.status", is("todo")));

        // todo -> in_progress
        mockMvc.perform(patch("/api/v1/sprints/{sprintId}/tasks/{taskId}/status", sprintId, taskId)
                .contentType(MediaType.APPLICATION_JSON)
                .content("""
                        {
                            "status": "in_progress"
                        }
                        """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.status", is("in_progress")));

        // in_progress -> in_review
        mockMvc.perform(patch("/api/v1/sprints/{sprintId}/tasks/{taskId}/status", sprintId, taskId)
                .contentType(MediaType.APPLICATION_JSON)
                .content("""
                        {
                            "status": "in_review"
                        }
                        """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.status", is("in_review")));

        // in_review -> done
        mockMvc.perform(patch("/api/v1/sprints/{sprintId}/tasks/{taskId}/status", sprintId, taskId)
                .contentType(MediaType.APPLICATION_JSON)
                .content("""
                        {
                            "status": "done"
                        }
                        """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.status", is("done")));
    }

    @Test
    void updateTaskStatus_invalidTransition_shouldReturn500() throws Exception {
        createSprint_shouldReturn201();

        MvcResult taskResult = mockMvc.perform(post("/api/v1/sprints/{sprintId}/tasks", sprintId)
                .contentType(MediaType.APPLICATION_JSON)
                .content("""
                        {
                            "sprintId": "%s",
                            "title": "Invalid transition task",
                            "orderIndex": 1
                        }
                        """.formatted(sprintId)))
                .andExpect(status().isCreated())
                .andReturn();

        String taskId = JsonPath.read(taskResult.getResponse().getContentAsString(), "$.data.id");

        // backlog -> done (invalid)
        mockMvc.perform(patch("/api/v1/sprints/{sprintId}/tasks/{taskId}/status", sprintId, taskId)
                .contentType(MediaType.APPLICATION_JSON)
                .content("""
                        {
                            "status": "done"
                        }
                        """))
                .andExpect(status().isInternalServerError());
    }

    @Test
    void addAndRemoveDependency_shouldWork() throws Exception {
        createSprint_shouldReturn201();

        MvcResult task1 = mockMvc.perform(post("/api/v1/sprints/{sprintId}/tasks", sprintId)
                .contentType(MediaType.APPLICATION_JSON)
                .content("""
                        {
                            "sprintId": "%s",
                            "title": "Task A",
                            "orderIndex": 1
                        }
                        """.formatted(sprintId)))
                .andExpect(status().isCreated())
                .andReturn();
        String taskAId = JsonPath.read(task1.getResponse().getContentAsString(), "$.data.id");

        MvcResult task2 = mockMvc.perform(post("/api/v1/sprints/{sprintId}/tasks", sprintId)
                .contentType(MediaType.APPLICATION_JSON)
                .content("""
                        {
                            "sprintId": "%s",
                            "title": "Task B",
                            "orderIndex": 2
                        }
                        """.formatted(sprintId)))
                .andExpect(status().isCreated())
                .andReturn();
        String taskBId = JsonPath.read(task2.getResponse().getContentAsString(), "$.data.id");

        // Add dependency (B depends on A)
        mockMvc.perform(post("/api/v1/sprints/{sprintId}/tasks/{taskId}/dependencies/{dependsOnId}",
                        sprintId, taskBId, taskAId))
                .andExpect(status().isCreated());

        // Remove dependency
        mockMvc.perform(delete("/api/v1/sprints/{sprintId}/tasks/{taskId}/dependencies/{dependsOnId}",
                        sprintId, taskBId, taskAId))
                .andExpect(status().isNoContent());
    }

    @Test
    void addSelfDependency_shouldReturn400() throws Exception {
        createSprint_shouldReturn201();

        MvcResult taskResult = mockMvc.perform(post("/api/v1/sprints/{sprintId}/tasks", sprintId)
                .contentType(MediaType.APPLICATION_JSON)
                .content("""
                        {
                            "sprintId": "%s",
                            "title": "Lonely task",
                            "orderIndex": 1
                        }
                        """.formatted(sprintId)))
                .andExpect(status().isCreated())
                .andReturn();
        String taskId = JsonPath.read(taskResult.getResponse().getContentAsString(), "$.data.id");

        mockMvc.perform(post("/api/v1/sprints/{sprintId}/tasks/{taskId}/dependencies/{dependsOnId}",
                        sprintId, taskId, taskId))
                .andExpect(status().isBadRequest());
    }

    // ==================== Dashboard ====================

    @Test
    void dashboardSummary_shouldReturn200() throws Exception {
        mockMvc.perform(get("/api/v1/dashboard/projects/{projectId}", projectId))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success", is(true)))
                .andExpect(jsonPath("$.data.totalProjects", is(greaterThanOrEqualTo(1))))
                .andExpect(jsonPath("$.data.tasksByStatus", is(notNullValue())));
    }

    // ==================== Workload ====================

    @Test
    void workload_shouldReturn200() throws Exception {
        createSprint_shouldReturn201();

        mockMvc.perform(get("/api/v1/sprints/{sprintId}/tasks/workload", sprintId))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success", is(true)))
                .andExpect(jsonPath("$.data", is(notNullValue())));
    }
}
