package com.codepulse.nexus.core.controller;

import com.codepulse.nexus.common.dto.ApiResponse;
import com.codepulse.nexus.core.dto.request.CreateTaskRequest;
import com.codepulse.nexus.core.dto.request.UpdateTaskRequest;
import com.codepulse.nexus.core.dto.request.UpdateTaskStatusRequest;
import com.codepulse.nexus.core.dto.response.TaskResponse;
import com.codepulse.nexus.core.dto.response.WorkloadResponse;
import com.codepulse.nexus.core.service.TaskService;
import com.codepulse.nexus.core.service.WorkloadService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/sprints/{sprintId}/tasks")
@Tag(name = "Tasks", description = "Task CRUD, status transitions, and dependencies")
public class TaskController {

    private final TaskService taskService;
    private final WorkloadService workloadService;

    public TaskController(TaskService taskService, WorkloadService workloadService) {
        this.taskService = taskService;
        this.workloadService = workloadService;
    }

    @GetMapping
    @Operation(summary = "List tasks in a sprint")
    public ResponseEntity<ApiResponse<com.codepulse.nexus.common.dto.pagination.PageResponseDto<TaskResponse>>> findBySprintId(
            @PathVariable UUID sprintId,
            @PageableDefault(size = 50, sort = "orderIndex", direction = Sort.Direction.ASC) Pageable pageable) {
        var result = taskService.findBySprintId(sprintId, pageable);
        return ResponseEntity.ok(ApiResponse.success(result));
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get task by ID")
    public ResponseEntity<ApiResponse<TaskResponse>> findById(@PathVariable UUID id) {
        return ResponseEntity.ok(ApiResponse.success(taskService.findById(id)));
    }

    @PostMapping
    @Operation(summary = "Create a new task")
    public ResponseEntity<ApiResponse<TaskResponse>> create(@PathVariable UUID sprintId,
                                                             @Valid @RequestBody CreateTaskRequest request) {
        if (!request.sprintId().equals(sprintId)) {
            throw new IllegalArgumentException("Sprint ID in path and body must match");
        }
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success("Task created", taskService.create(request)));
    }

    @PutMapping("/{id}")
    @Operation(summary = "Update task details")
    public ResponseEntity<ApiResponse<TaskResponse>> update(@PathVariable UUID id,
                                                             @Valid @RequestBody UpdateTaskRequest request) {
        return ResponseEntity.ok(ApiResponse.success("Task updated", taskService.update(id, request)));
    }

    @PatchMapping("/{id}/status")
    @Operation(summary = "Update task status with state machine validation")
    public ResponseEntity<ApiResponse<TaskResponse>> updateStatus(@PathVariable UUID id,
                                                                   @Valid @RequestBody UpdateTaskStatusRequest request) {
        return ResponseEntity.ok(ApiResponse.success("Status updated", taskService.updateStatus(id, request)));
    }

    @DeleteMapping("/{id}")
    @Operation(summary = "Delete a task")
    public ResponseEntity<Void> delete(@PathVariable UUID id) {
        taskService.delete(id);
        return ResponseEntity.noContent().build();
    }

    @PostMapping("/{taskId}/dependencies/{dependsOnId}")
    @Operation(summary = "Add a dependency (taskId depends on dependsOnId)")
    public ResponseEntity<ApiResponse<Void>> addDependency(@PathVariable UUID taskId,
                                                            @PathVariable UUID dependsOnId) {
        taskService.addDependency(taskId, dependsOnId);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.successMessage("Dependency added"));
    }

    @DeleteMapping("/{taskId}/dependencies/{dependsOnId}")
    @Operation(summary = "Remove a dependency")
    public ResponseEntity<Void> removeDependency(@PathVariable UUID taskId,
                                                  @PathVariable UUID dependsOnId) {
        taskService.removeDependency(taskId, dependsOnId);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/workload")
    @Operation(summary = "Get workload distribution for the sprint")
    public ResponseEntity<ApiResponse<List<WorkloadResponse>>> getWorkload(@PathVariable UUID sprintId) {
        return ResponseEntity.ok(ApiResponse.success(workloadService.getSprintWorkload(sprintId)));
    }
}
