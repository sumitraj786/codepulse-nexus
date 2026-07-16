package com.codepulse.nexus.aigateway.service;

import com.codepulse.nexus.aigateway.client.FastApiClient;
import com.codepulse.nexus.aigateway.dto.RiskPredictionRequest;
import com.codepulse.nexus.aigateway.dto.RiskPredictionResponse;
import com.codepulse.nexus.aigateway.dto.SprintRiskResponse;
import com.codepulse.nexus.aigateway.dto.TeamBurnoutResponse;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.Map;
import java.util.UUID;

@Service
public class AiPredictionService {

    private static final Logger log = LoggerFactory.getLogger(AiPredictionService.class);

    private final FastApiClient fastApiClient;

    public AiPredictionService(FastApiClient fastApiClient) {
        this.fastApiClient = fastApiClient;
    }

    @Cacheable(value = "sprint-risk", key = "#sprintId", unless = "#result.riskScore() == null")
    public SprintRiskResponse predictSprintRisk(UUID sprintId) {
        var request = new RiskPredictionRequest(sprintId, buildSprintFeatures(sprintId));
        RiskPredictionResponse raw = fastApiClient.predictSprintRisk(request).block();

        if (raw == null || raw.riskScore() == null) {
            return new SprintRiskResponse(sprintId, null, null, null, null, "unknown", null, Instant.now());
        }

        return new SprintRiskResponse(
                sprintId, null,
                raw.riskScore(), raw.delayProbability(), raw.velocityDeviation(),
                classifyRisk(raw.riskScore()),
                raw.recommendedAction(),
                raw.predictedAt() != null ? raw.predictedAt() : Instant.now());
    }

    @Cacheable(value = "sprint-risk", key = "#sprintId", unless = "#result.riskScore() == null")
    public SprintRiskResponse predictTaskDelay(UUID taskId) {
        var request = new RiskPredictionRequest(taskId, Map.of());
        RiskPredictionResponse raw = fastApiClient.predictTaskDelay(request).block();

        if (raw == null || raw.riskScore() == null) {
            return new SprintRiskResponse(taskId, null, null, null, null, "unknown", null, Instant.now());
        }

        return new SprintRiskResponse(
                taskId, null,
                raw.riskScore(), raw.delayProbability(), raw.velocityDeviation(),
                classifyRisk(raw.riskScore()),
                raw.recommendedAction(),
                raw.predictedAt() != null ? raw.predictedAt() : Instant.now());
    }

    @Cacheable(value = "burnout-risk", key = "#teamId", unless = "#result.burnoutRisk() == null")
    public TeamBurnoutResponse predictBurnoutRisk(UUID teamId) {
        var request = new RiskPredictionRequest(teamId, Map.of());
        RiskPredictionResponse raw = fastApiClient.predictBurnoutRisk(request).block();

        if (raw == null || raw.burnoutRisk() == null) {
            return new TeamBurnoutResponse(teamId, null, null, "unknown", 0, 0, 0, null, Instant.now());
        }

        return new TeamBurnoutResponse(
                teamId, null,
                raw.burnoutRisk(),
                classifyRisk(raw.burnoutRisk()),
                0, 0, 0,
                raw.recommendedAction(),
                raw.predictedAt() != null ? raw.predictedAt() : Instant.now());
    }

    private String classifyRisk(BigDecimal score) {
        if (score == null) return "unknown";
        double s = score.doubleValue();
        if (s >= 70) return "high";
        if (s >= 40) return "medium";
        return "low";
    }

    private Map<String, Object> buildSprintFeatures(UUID sprintId) {
        return Map.of("sprintId", sprintId.toString(), "includeHistory", true);
    }
}
