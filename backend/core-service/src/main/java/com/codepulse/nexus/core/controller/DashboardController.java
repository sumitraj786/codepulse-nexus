package com.codepulse.nexus.core.controller;

import com.codepulse.nexus.common.dto.ApiResponse;
import com.codepulse.nexus.core.dto.response.DashboardSummaryResponse;
import com.codepulse.nexus.core.service.DashboardService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.UUID;

@RestController
@RequestMapping("/api/v1/dashboard")
@Tag(name = "Dashboard", description = "Aggregated project health and KPIs")
public class DashboardController {

    private final DashboardService dashboardService;

    public DashboardController(DashboardService dashboardService) {
        this.dashboardService = dashboardService;
    }

    @GetMapping("/projects/{projectId}")
    @Operation(summary = "Get dashboard summary for a project")
    public ResponseEntity<ApiResponse<DashboardSummaryResponse>> summary(@PathVariable UUID projectId) {
        return ResponseEntity.ok(ApiResponse.success(dashboardService.getSummary(projectId)));
    }
}
