package com.codepulse.nexus.notification.config;

import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.info.Contact;
import io.swagger.v3.oas.models.info.Info;
import io.swagger.v3.oas.models.info.License;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class OpenApiConfig {

    @Bean
    public OpenAPI notificationServiceOpenAPI() {
        return new OpenAPI()
                .info(new Info()
                        .title("CodePulse Nexus — Notification Service")
                        .description("In-app, email, and webhook notification management. "
                                + "Supports RabbitMQ event-driven dispatching and async email delivery.")
                        .version("1.0.0")
                        .contact(new Contact()
                                .name("CodePulse Team")
                                .email("dev@codepulse.io"))
                        .license(new License()
                                .name("Proprietary")));
    }
}
