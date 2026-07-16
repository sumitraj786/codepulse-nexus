package com.codepulse.nexus.core.config;

import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.info.Contact;
import io.swagger.v3.oas.models.info.Info;
import io.swagger.v3.oas.models.info.License;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class OpenApiConfig {

    @Bean
    public OpenAPI coreServiceOpenAPI() {
        return new OpenAPI()
                .info(new Info()
                        .title("CodePulse Nexus — Core Service")
                        .description("Core business logic for CodePulse Nexus. "
                                + "Manages projects, sprints, tasks, teams, and dashboard analytics.")
                        .version("1.0.0")
                        .contact(new Contact()
                                .name("CodePulse Team")
                                .email("dev@codepulse.io"))
                        .license(new License()
                                .name("Proprietary")));
    }
}
