package com.codepulse.nexus.reporting.controller;

import com.codepulse.nexus.common.dto.ApiResponse;
import com.codepulse.nexus.reporting.dto.ProjectHealthReportResponse;
import com.codepulse.nexus.reporting.dto.RiskTrendResponse;
import com.codepulse.nexus.reporting.dto.SprintReportResponse;
import com.codepulse.nexus.reporting.dto.TeamVelocityResponse;
import com.codepulse.nexus.reporting.service.ExportService;
import com.codepulse.nexus.reporting.service.ProjectReportService;
import com.codepulse.nexus.reporting.service.SprintReportService;
import com.codepulse.nexus.reporting.service.TeamReportService;
import com.codepulse.nexus.reporting.repository.RiskTrendRepository;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.UUID;

@RestController
@RequestMapping("/api/v1/reports")
@Tag(name = "Reports", description = "Read-only project, sprint, team reports and exports")
public class ReportController {

    private final ProjectReportService projectReportService;
    private final SprintReportService sprintReportService;
    private final TeamReportService teamReportService;
    private final ExportService exportService;
    private final RiskTrendRepository riskTrendRepository;

    public ReportController(ProjectReportService projectReportService,
                            SprintReportService sprintReportService,
                            TeamReportService teamReportService,
                            ExportService exportService,
                            RiskTrendRepository riskTrendRepository) {
        this.projectReportService = projectReportService;
        this.sprintReportService = sprintReportService;
        this.teamReportService = teamReportService;
        this.exportService = exportService;
        this.riskTrendRepository = riskTrendRepository;
    }

    @GetMapping("/project/{id}")
    @Operation(summary = "Get project health report (JSON)")
    @ApiResponses({
        @ApiResponse(responseCode = "200", description = "Project health report"),
        @ApiResponse(responseCode = "404", description = "Project not found")
    })
    public ResponseEntity<ApiResponse<ProjectHealthReportResponse>> projectReport(@PathVariable UUID id) {
        return ResponseEntity.ok(ApiResponse.success(projectReportService.generateReport(id)));
    }

    @GetMapping("/sprint/{id}")
    @Operation(summary = "Get sprint report (JSON)")
    @ApiResponses({
        @ApiResponse(responseCode = "200", description = "Sprint report"),
        @ApiResponse(responseCode = "404", description = "Sprint not found")
    })
    public ResponseEntity<ApiResponse<SprintReportResponse>> sprintReport(@PathVariable UUID id) {
        return ResponseEntity.ok(ApiResponse.success(sprintReportService.generateReport(id)));
    }

    @GetMapping("/team/{id}/velocity")
    @Operation(summary = "Get team velocity report (JSON)")
    @ApiResponses({
        @ApiResponse(responseCode = "200", description = "Team velocity report"),
        @ApiResponse(responseCode = "404", description = "Team not found")
    })
    public ResponseEntity<ApiResponse<TeamVelocityResponse>> teamVelocity(@PathVariable UUID id) {
        return ResponseEntity.ok(ApiResponse.success(teamReportService.getVelocity(id)));
    }

    @GetMapping("/project/{id}/pdf")
    @Operation(summary = "Export project health report as PDF")
    @ApiResponses({
        @ApiResponse(responseCode = "200", description = "PDF file"),
        @ApiResponse(responseCode = "404", description = "Project not found")
    })
    public ResponseEntity<byte[]> projectPdf(@PathVariable UUID id) {
        ProjectHealthReportResponse report = projectReportService.generateReport(id);
        byte[] pdf = exportService.exportProjectHealthPdf(report);
        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_PDF);
        headers.setContentDispositionFormData("filename", "project-report-" + id + ".pdf");
        return new ResponseEntity<>(pdf, headers, HttpStatus.OK);
    }

    @GetMapping("/project/{id}/csv")
    @Operation(summary = "Export project health report as CSV")
    @ApiResponses({
        @ApiResponse(responseCode = "200", description = "CSV file"),
        @ApiResponse(responseCode = "404", description = "Project not found")
    })
    public ResponseEntity<byte[]> projectCsv(@PathVariable UUID id) {
        ProjectHealthReportResponse report = projectReportService.generateReport(id);
        byte[] csv = exportService.exportProjectHealthCsv(report);
        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.TEXT_PLAIN);
        headers.set(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=project-report-" + id + ".csv");
        return new ResponseEntity<>(csv, headers, HttpStatus.OK);
    }

    @GetMapping("/sprint/{id}/pdf")
    @Operation(summary = "Export sprint report as PDF")
    @ApiResponses({
        @ApiResponse(responseCode = "200", description = "PDF file"),
        @ApiResponse(responseCode = "404", description = "Sprint not found")
    })
    public ResponseEntity<byte[]> sprintPdf(@PathVariable UUID id) {
        SprintReportResponse report = sprintReportService.generateReport(id);
        byte[] pdf = exportService.exportSprintPdf(report);
        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_PDF);
        headers.setContentDispositionFormData("filename", "sprint-report-" + id + ".pdf");
        return new ResponseEntity<>(pdf, headers, HttpStatus.OK);
    }

    @GetMapping("/sprint/{id}/csv")
    @Operation(summary = "Export sprint report as CSV")
    @ApiResponses({
        @ApiResponse(responseCode = "200", description = "CSV file"),
        @ApiResponse(responseCode = "404", description = "Sprint not found")
    })
    public ResponseEntity<byte[]> sprintCsv(@PathVariable UUID id) {
        SprintReportResponse report = sprintReportService.generateReport(id);
        byte[] csv = exportService.exportSprintCsv(report);
        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.TEXT_PLAIN);
        headers.set(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=sprint-report-" + id + ".csv");
        return new ResponseEntity<>(csv, headers, HttpStatus.OK);
    }

    @GetMapping("/risk/{entityType}/{entityId}")
    @Operation(summary = "Get risk prediction trend for an entity")
    @ApiResponses({
        @ApiResponse(responseCode = "200", description = "Risk trend data")
    })
    public ResponseEntity<ApiResponse<RiskTrendResponse>> riskTrend(
            @PathVariable String entityType, @PathVariable UUID entityId) {
        var predictions = riskTrendRepository
                .findByEntityTypeAndEntityIdOrderByPredictedAtDesc(entityType, entityId);
        var snapshots = predictions.stream()
                .map(p -> new RiskTrendResponse.RiskSnapshot(
                        p.getId(), p.getRiskScore(), p.getDelayProbability(),
                        p.getBurnoutRisk(), p.getVelocityDeviation(),
                        p.getRecommendedAction(), p.getModelVersion(), p.getPredictedAt()))
                .toList();
        return ResponseEntity.ok(ApiResponse.success(
                new RiskTrendResponse(entityId, entityType, snapshots)));
    }
}
