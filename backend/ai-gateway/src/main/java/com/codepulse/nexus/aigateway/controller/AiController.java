package com.codepulse.nexus.aigateway.controller;

import com.codepulse.nexus.aigateway.dto.RecommendationResponse;
import com.codepulse.nexus.aigateway.dto.SprintRiskResponse;
import com.codepulse.nexus.aigateway.dto.TeamBurnoutResponse;
import com.codepulse.nexus.aigateway.service.AiPredictionService;
import com.codepulse.nexus.aigateway.service.RecommendationService;
import com.codepulse.nexus.aigateway.client.FastApiClient;
import com.codepulse.nexus.common.dto.ApiResponse;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.UUID;

@RestController
@RequestMapping("/api/v1/ai")
@Tag(name = "AI Gateway", description = "Risk predictions, burnout detection, recommendations, and model training")
public class AiController {

    private final AiPredictionService aiPredictionService;
    private final RecommendationService recommendationService;
    private final FastApiClient fastApiClient;

    public AiController(AiPredictionService aiPredictionService,
                        RecommendationService recommendationService,
                        FastApiClient fastApiClient) {
        this.aiPredictionService = aiPredictionService;
        this.recommendationService = recommendationService;
        this.fastApiClient = fastApiClient;
    }

    @GetMapping("/risk/sprint/{id}")
    @Operation(summary = "Predict sprint risk score")
    @ApiResponses({
        @ApiResponse(responseCode = "200", description = "Sprint risk prediction"),
        @ApiResponse(responseCode = "503", description = "FastAPI service unavailable (fallback response)")
    })
    public ResponseEntity<ApiResponse<SprintRiskResponse>> predictSprintRisk(@PathVariable UUID id) {
        SprintRiskResponse response = aiPredictionService.predictSprintRisk(id);
        return ResponseEntity.ok(ApiResponse.success(response));
    }

    @GetMapping("/risk/task/{id}")
    @Operation(summary = "Predict task delay probability")
    @ApiResponses({
        @ApiResponse(responseCode = "200", description = "Task delay prediction"),
        @ApiResponse(responseCode = "503", description = "FastAPI service unavailable (fallback response)")
    })
    public ResponseEntity<ApiResponse<SprintRiskResponse>> predictTaskDelay(@PathVariable UUID id) {
        SprintRiskResponse response = aiPredictionService.predictTaskDelay(id);
        return ResponseEntity.ok(ApiResponse.success(response));
    }

    @GetMapping("/risk/team/{id}")
    @Operation(summary = "Predict team burnout risk")
    @ApiResponses({
        @ApiResponse(responseCode = "200", description = "Team burnout risk prediction"),
        @ApiResponse(responseCode = "503", description = "FastAPI service unavailable (fallback response)")
    })
    public ResponseEntity<ApiResponse<TeamBurnoutResponse>> predictBurnoutRisk(@PathVariable UUID id) {
        TeamBurnoutResponse response = aiPredictionService.predictBurnoutRisk(id);
        return ResponseEntity.ok(ApiResponse.success(response));
    }

    @GetMapping("/recommendations/sprint/{id}")
    @Operation(summary = "Get actionable recommendations for a sprint")
    @ApiResponses({
        @ApiResponse(responseCode = "200", description = "Recommendations retrieved"),
        @ApiResponse(responseCode = "503", description = "FastAPI service unavailable")
    })
    public ResponseEntity<ApiResponse<RecommendationResponse>> getSprintRecommendations(@PathVariable UUID id) {
        RecommendationResponse response = recommendationService.getSprintRecommendations(id);
        return ResponseEntity.ok(ApiResponse.success(response));
    }

    @PostMapping("/train/trigger")
    @Operation(summary = "Trigger model re-training on FastAPI")
    @ApiResponses({
        @ApiResponse(responseCode = "202", description = "Training triggered successfully"),
        @ApiResponse(responseCode = "503", description = "FastAPI service unavailable")
    })
    public ResponseEntity<ApiResponse<Void>> triggerTraining() {
        fastApiClient.triggerModelTraining().block();
        return ResponseEntity.status(HttpStatus.ACCEPTED)
                .body(ApiResponse.successMessage("Model training triggered"));
    }
}
