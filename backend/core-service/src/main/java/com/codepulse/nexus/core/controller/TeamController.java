package com.codepulse.nexus.core.controller;

import com.codepulse.nexus.common.dto.ApiResponse;
import com.codepulse.nexus.core.dto.request.CreateTeamRequest;
import com.codepulse.nexus.core.dto.response.TeamResponse;
import com.codepulse.nexus.core.service.TeamService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/projects/{projectId}/teams")
@Tag(name = "Teams", description = "Team management within projects")
public class TeamController {

    private final TeamService teamService;

    public TeamController(TeamService teamService) {
        this.teamService = teamService;
    }

    @GetMapping
    @Operation(summary = "List all teams in a project")
    public ResponseEntity<ApiResponse<List<TeamResponse>>> findByProjectId(@PathVariable UUID projectId) {
        return ResponseEntity.ok(ApiResponse.success(teamService.findByProjectId(projectId)));
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get team by ID")
    public ResponseEntity<ApiResponse<TeamResponse>> findById(@PathVariable UUID id) {
        return ResponseEntity.ok(ApiResponse.success(teamService.findById(id)));
    }

    @PostMapping
    @Operation(summary = "Create a new team")
    public ResponseEntity<ApiResponse<TeamResponse>> create(@PathVariable UUID projectId,
                                                             @Valid @RequestBody CreateTeamRequest request) {
        if (!request.projectId().equals(projectId)) {
            throw new IllegalArgumentException("Project ID in path and body must match");
        }
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success("Team created", teamService.create(request)));
    }

    @DeleteMapping("/{id}")
    @Operation(summary = "Delete a team")
    public ResponseEntity<Void> delete(@PathVariable UUID id) {
        teamService.delete(id);
        return ResponseEntity.noContent().build();
    }

    @PostMapping("/{teamId}/members/{userId}")
    @Operation(summary = "Add a member to a team")
    public ResponseEntity<ApiResponse<TeamResponse.TeamMemberResponse>> addMember(
            @PathVariable UUID teamId, @PathVariable UUID userId,
            @RequestBody com.codepulse.nexus.core.entity.enums.TeamRole role) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success("Member added", teamService.addMember(teamId, userId, role)));
    }

    @DeleteMapping("/{teamId}/members/{userId}")
    @Operation(summary = "Remove a member from a team")
    public ResponseEntity<Void> removeMember(@PathVariable UUID teamId, @PathVariable UUID userId) {
        teamService.removeMember(teamId, userId);
        return ResponseEntity.noContent().build();
    }
}
