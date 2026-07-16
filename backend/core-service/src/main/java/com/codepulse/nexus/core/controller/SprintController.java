package com.codepulse.nexus.core.controller;

import com.codepulse.nexus.common.dto.ApiResponse;
import com.codepulse.nexus.core.dto.request.CreateSprintRequest;
import com.codepulse.nexus.core.dto.request.UpdateSprintRequest;
import com.codepulse.nexus.core.dto.response.SprintResponse;
import com.codepulse.nexus.core.service.SprintService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/projects/{projectId}/sprints")
@Tag(name = "Sprints", description = "Sprint lifecycle within projects")
public class SprintController {

    private final SprintService sprintService;

    public SprintController(SprintService sprintService) {
        this.sprintService = sprintService;
    }

    @GetMapping
    @Operation(summary = "List all sprints in a project")
    public ResponseEntity<ApiResponse<List<SprintResponse>>> findByProjectId(@PathVariable UUID projectId) {
        return ResponseEntity.ok(ApiResponse.success(sprintService.findByProjectId(projectId)));
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get sprint by ID")
    public ResponseEntity<ApiResponse<SprintResponse>> findById(@PathVariable UUID id) {
        return ResponseEntity.ok(ApiResponse.success(sprintService.findById(id)));
    }

    @PostMapping
    @Operation(summary = "Create a new sprint")
    public ResponseEntity<ApiResponse<SprintResponse>> create(@PathVariable UUID projectId,
                                                               @Valid @RequestBody CreateSprintRequest request) {
        if (!request.projectId().equals(projectId)) {
            throw new IllegalArgumentException("Project ID in path and body must match");
        }
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success("Sprint created", sprintService.create(request)));
    }

    @PutMapping("/{id}")
    @Operation(summary = "Update a sprint")
    public ResponseEntity<ApiResponse<SprintResponse>> update(@PathVariable UUID id,
                                                               @Valid @RequestBody UpdateSprintRequest request) {
        return ResponseEntity.ok(ApiResponse.success("Sprint updated", sprintService.update(id, request)));
    }

    @PostMapping("/{id}/start")
    @Operation(summary = "Start a sprint")
    public ResponseEntity<ApiResponse<SprintResponse>> start(@PathVariable UUID id) {
        return ResponseEntity.ok(ApiResponse.success("Sprint started", sprintService.startSprint(id)));
    }

    @PostMapping("/{id}/complete")
    @Operation(summary = "Complete a sprint")
    public ResponseEntity<ApiResponse<SprintResponse>> complete(@PathVariable UUID id) {
        return ResponseEntity.ok(ApiResponse.success("Sprint completed", sprintService.completeSprint(id)));
    }

    @DeleteMapping("/{id}")
    @Operation(summary = "Delete a sprint")
    public ResponseEntity<Void> delete(@PathVariable UUID id) {
        sprintService.delete(id);
        return ResponseEntity.noContent().build();
    }
}
