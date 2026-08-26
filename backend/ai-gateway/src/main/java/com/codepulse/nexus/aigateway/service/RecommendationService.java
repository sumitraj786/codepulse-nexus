package com.codepulse.nexus.aigateway.service;

import com.codepulse.nexus.aigateway.client.FastApiClient;
import com.codepulse.nexus.aigateway.dto.RecommendationResponse;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@Service
public class RecommendationService {

    private static final Logger log = LoggerFactory.getLogger(RecommendationService.class);

    private final FastApiClient fastApiClient;

    public RecommendationService(FastApiClient fastApiClient) {
        this.fastApiClient = fastApiClient;
    }

    @Cacheable(value = "recommendations", key = "#sprintId")
    public RecommendationResponse getSprintRecommendations(UUID sprintId) {
        List<Map<String, Object>> rawList = fastApiClient
                .getRecommendations("sprint", sprintId.toString())
                .block();

        if (rawList == null || rawList.isEmpty()) {
            return new RecommendationResponse(sprintId, "sprint", List.of(), Instant.now());
        }

        List<RecommendationResponse.Recommendation> recommendations = rawList.stream()
                .map(m -> new RecommendationResponse.Recommendation(
                        (String) m.getOrDefault("priority", "medium"),
                        (String) m.getOrDefault("category", "general"),
                        (String) m.getOrDefault("message", ""),
                        (String) m.get("actionUrl")))
                .toList();

        return new RecommendationResponse(sprintId, "sprint", recommendations, Instant.now());
    }
}
