package com.codepulse.nexus.aigateway.client;

import com.codepulse.nexus.aigateway.dto.RiskPredictionRequest;
import com.codepulse.nexus.aigateway.dto.RiskPredictionResponse;
import io.github.resilience4j.circuitbreaker.annotation.CircuitBreaker;
import io.github.resilience4j.retry.annotation.Retry;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.core.ParameterizedTypeReference;
import org.springframework.stereotype.Component;
import org.springframework.web.reactive.function.client.WebClient;
import reactor.core.publisher.Mono;

import java.time.Duration;
import java.util.List;
import java.util.Map;

@Component
public class FastApiClient {

    private static final Logger log = LoggerFactory.getLogger(FastApiClient.class);

    private static final String CB_NAME = "fastapi";
    private static final String RISK_RESPONSE_FALLBACK = """
            {"riskScore": null, "delayProbability": null, "burnoutRisk": null, "velocityDeviation": null}
            """;

    private final WebClient webClient;

    public FastApiClient(WebClient fastApiWebClient) {
        this.webClient = fastApiWebClient;
    }

    @CircuitBreaker(name = CB_NAME, fallbackMethod = "fallbackRiskPrediction")
    @Retry(name = CB_NAME)
    public Mono<RiskPredictionResponse> predictSprintRisk(RiskPredictionRequest request) {
        return webClient.post()
                .uri("/predict/sprint-risk")
                .bodyValue(request)
                .retrieve()
                .bodyToMono(RiskPredictionResponse.class)
                .timeout(Duration.ofSeconds(25))
                .doOnSuccess(r -> log.debug("Sprint risk predicted for {}", request.entityId()))
                .doOnError(e -> log.warn("Sprint risk prediction failed: {}", e.getMessage()));
    }

    @CircuitBreaker(name = CB_NAME, fallbackMethod = "fallbackRiskPrediction")
    @Retry(name = CB_NAME)
    public Mono<RiskPredictionResponse> predictTaskDelay(RiskPredictionRequest request) {
        return webClient.post()
                .uri("/predict/task-delay")
                .bodyValue(request)
                .retrieve()
                .bodyToMono(RiskPredictionResponse.class)
                .timeout(Duration.ofSeconds(25))
                .doOnSuccess(r -> log.debug("Task delay predicted for {}", request.entityId()))
                .doOnError(e -> log.warn("Task delay prediction failed: {}", e.getMessage()));
    }

    @CircuitBreaker(name = CB_NAME, fallbackMethod = "fallbackRiskPrediction")
    @Retry(name = CB_NAME)
    public Mono<RiskPredictionResponse> predictBurnoutRisk(RiskPredictionRequest request) {
        return webClient.post()
                .uri("/predict/burnout")
                .bodyValue(request)
                .retrieve()
                .bodyToMono(RiskPredictionResponse.class)
                .timeout(Duration.ofSeconds(25))
                .doOnSuccess(r -> log.debug("Burnout risk predicted for {}", request.entityId()))
                .doOnError(e -> log.warn("Burnout risk prediction failed: {}", e.getMessage()));
    }

    public Mono<List<Map<String, Object>>> getRecommendations(String entityType, String entityId) {
        return webClient.get()
                .uri("/recommendations/{entityType}/{entityId}", entityType, entityId)
                .retrieve()
                .bodyToMono(new ParameterizedTypeReference<List<Map<String, Object>>>() {})
                .timeout(Duration.ofSeconds(15))
                .doOnSuccess(r -> log.debug("Recommendations fetched for {} {}", entityType, entityId))
                .doOnError(e -> log.warn("Recommendations fetch failed: {}", e.getMessage()));
    }

    public Mono<Void> triggerModelTraining() {
        return webClient.post()
                .uri("/train")
                .retrieve()
                .bodyToMono(Void.class)
                .timeout(Duration.ofMinutes(5))
                .doOnSuccess(v -> log.info("Model training triggered"))
                .doOnError(e -> log.error("Model training trigger failed: {}", e.getMessage()));
    }

    private Mono<RiskPredictionResponse> fallbackRiskPrediction(RiskPredictionRequest request, Throwable t) {
        log.warn("Fallback for risk prediction {}: {}", request.entityId(), t.getMessage());
        return Mono.just(new RiskPredictionResponse(null, request.entityId(), null,
                null, null, null, null, null, null, null));
    }
}
