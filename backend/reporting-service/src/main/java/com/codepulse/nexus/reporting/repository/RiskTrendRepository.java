package com.codepulse.nexus.reporting.repository;

import com.codepulse.nexus.reporting.entity.RiskPrediction;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;

@Repository
public interface RiskTrendRepository extends JpaRepository<RiskPrediction, UUID> {

    List<RiskPrediction> findByEntityTypeAndEntityIdOrderByPredictedAtDesc(
            String entityType, UUID entityId);
}
