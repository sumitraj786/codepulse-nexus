package com.codepulse.nexus.aigateway.config;

import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.info.Contact;
import io.swagger.v3.oas.models.info.Info;
import io.swagger.v3.oas.models.info.License;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class OpenApiConfig {

    @Bean
    public OpenAPI aiGatewayOpenAPI() {
        return new OpenAPI()
                .info(new Info()
                        .title("CodePulse Nexus — AI Gateway")
                        .description("Proxy service between Spring ecosystem and Python FastAPI ML service. "
                                + "Provides risk predictions, burnout detection, and actionable recommendations "
                                + "with Redis caching, circuit breakers, and automatic retries.")
                        .version("1.0.0")
                        .contact(new Contact()
                                .name("CodePulse Team")
                                .email("dev@codepulse.io"))
                        .license(new License()
                                .name("Proprietary")));
    }
}
