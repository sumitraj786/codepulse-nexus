package com.codepulse.nexus.reporting.config;

import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.info.Contact;
import io.swagger.v3.oas.models.info.Info;
import io.swagger.v3.oas.models.info.License;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class OpenApiConfig {

    @Bean
    public OpenAPI reportingServiceOpenAPI() {
        return new OpenAPI()
                .info(new Info()
                        .title("CodePulse Nexus — Reporting Service")
                        .description("Read-only reporting and export service. "
                                + "Generates project health, sprint, and team velocity reports "
                                + "in JSON, PDF, and CSV formats.")
                        .version("1.0.0")
                        .contact(new Contact()
                                .name("CodePulse Team")
                                .email("dev@codepulse.io"))
                        .license(new License()
                                .name("Proprietary")));
    }
}
