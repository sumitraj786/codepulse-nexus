package com.codepulse.nexus.aigateway.dto;

import java.time.Instant;
import java.util.List;
import java.util.UUID;

public record RecommendationResponse(
    UUID entityId,
    String entityType,
    List<Recommendation> recommendations,
    Instant generatedAt
) {

    public record Recommendation(
        String priority,
        String category,
        String message,
        String actionUrl
    ) {}
}
