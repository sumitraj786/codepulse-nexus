package com.codepulse.nexus.aigateway.config;

import org.springframework.boot.context.properties.ConfigurationProperties;

@ConfigurationProperties(prefix = "ai.fastapi")
public record AiGatewayProperties(
    String baseUrl,
    int connectTimeout,
    int readTimeout
) {}
