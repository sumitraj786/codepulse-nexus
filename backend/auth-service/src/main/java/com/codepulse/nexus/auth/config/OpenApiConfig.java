package com.codepulse.nexus.auth.config;

import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.info.Contact;
import io.swagger.v3.oas.models.info.Info;
import io.swagger.v3.oas.models.info.License;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class OpenApiConfig {

    @Bean
    public OpenAPI authServiceOpenAPI() {
        return new OpenAPI()
                .info(new Info()
                        .title("CodePulse Nexus — Auth Service")
                        .description("Authentication and authorization service for CodePulse Nexus. "
                                + "Provides JWT-based registration, login, token refresh, and user profile management.")
                        .version("1.0.0")
                        .contact(new Contact()
                                .name("CodePulse Team")
                                .email("dev@codepulse.io"))
                        .license(new License()
                                .name("Proprietary")));
    }
}
