package com.codepulse.nexus.reporting.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import org.hibernate.annotations.Immutable;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.UUID;

@Entity
@Immutable
@Table(name = "risk_predictions")
public class RiskPrediction {

    @Id
    @Column(name = "id", updatable = false, nullable = false)
    private UUID id;

    @Column(name = "entity_type", nullable = false, length = 20)
    private String entityType;

    @Column(name = "entity_id", nullable = false)
    private UUID entityId;

    @Column(name = "risk_score", precision = 5, scale = 2)
    private BigDecimal riskScore;

    @Column(name = "delay_probability", precision = 5, scale = 2)
    private BigDecimal delayProbability;

    @Column(name = "burnout_risk", precision = 5, scale = 2)
    private BigDecimal burnoutRisk;

    @Column(name = "velocity_deviation", precision = 5, scale = 2)
    private BigDecimal velocityDeviation;

    @Column(name = "recommended_action", columnDefinition = "TEXT")
    private String recommendedAction;

    @Column(name = "model_version", nullable = false, length = 50)
    private String modelVersion;

    @Column(name = "predicted_at", nullable = false)
    private Instant predictedAt;

    @Column(name = "expires_at")
    private Instant expiresAt;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    public UUID getId() { return id; }
    public String getEntityType() { return entityType; }
    public UUID getEntityId() { return entityId; }
    public BigDecimal getRiskScore() { return riskScore; }
    public BigDecimal getDelayProbability() { return delayProbability; }
    public BigDecimal getBurnoutRisk() { return burnoutRisk; }
    public BigDecimal getVelocityDeviation() { return velocityDeviation; }
    public String getRecommendedAction() { return recommendedAction; }
    public String getModelVersion() { return modelVersion; }
    public Instant getPredictedAt() { return predictedAt; }
    public Instant getExpiresAt() { return expiresAt; }
    public Instant getCreatedAt() { return createdAt; }
}
