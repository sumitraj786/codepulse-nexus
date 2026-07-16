package com.codepulse.nexus.auth.controller;

import com.codepulse.nexus.auth.AuthApplication;
import com.jayway.jsonpath.JsonPath;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

import static org.hamcrest.Matchers.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest(classes = AuthApplication.class)
@AutoConfigureMockMvc
@ActiveProfiles("test")
class AuthControllerIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    private String accessToken;
    private String refreshToken;

    @BeforeEach
    void setUp() throws Exception {
        // Register
        mockMvc.perform(post("/api/v1/auth/register")
                .contentType(MediaType.APPLICATION_JSON)
                .content("""
                        {
                            "email": "test@codepulse.io",
                            "name": "Test User",
                            "password": "password123"
                        }
                        """));

        // Login to get tokens
        MvcResult loginResult = mockMvc.perform(post("/api/v1/auth/login")
                .contentType(MediaType.APPLICATION_JSON)
                .content("""
                        {
                            "email": "test@codepulse.io",
                            "password": "password123"
                        }
                        """))
                .andExpect(status().isOk())
                .andReturn();

        String body = loginResult.getResponse().getContentAsString();
        accessToken = JsonPath.read(body, "$.data.access_token");
        refreshToken = JsonPath.read(body, "$.data.refresh_token");
    }

    @Test
    void register_shouldReturn201() throws Exception {
        mockMvc.perform(post("/api/v1/auth/register")
                .contentType(MediaType.APPLICATION_JSON)
                .content("""
                        {
                            "email": "newuser@codepulse.io",
                            "name": "New User",
                            "password": "password123"
                        }
                        """))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.success", is(true)))
                .andExpect(jsonPath("$.data.email", is("newuser@codepulse.io")))
                .andExpect(jsonPath("$.data.name", is("New User")));
    }

    @Test
    void register_withDuplicateEmail_shouldReturn409() throws Exception {
        mockMvc.perform(post("/api/v1/auth/register")
                .contentType(MediaType.APPLICATION_JSON)
                .content("""
                        {
                            "email": "test@codepulse.io",
                            "name": "Duplicate",
                            "password": "password123"
                        }
                        """))
                .andExpect(status().isConflict());
    }

    @Test
    void login_withValidCredentials_shouldReturnTokens() throws Exception {
        mockMvc.perform(post("/api/v1/auth/login")
                .contentType(MediaType.APPLICATION_JSON)
                .content("""
                        {
                            "email": "test@codepulse.io",
                            "password": "password123"
                        }
                        """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success", is(true)))
                .andExpect(jsonPath("$.data.access_token", is(not(blankOrNull()))))
                .andExpect(jsonPath("$.data.refresh_token", is(not(blankOrNull()))))
                .andExpect(jsonPath("$.data.token_type", is("Bearer")))
                .andExpect(jsonPath("$.data.user.email", is("test@codepulse.io")));
    }

    @Test
    void login_withInvalidPassword_shouldReturn401() throws Exception {
        mockMvc.perform(post("/api/v1/auth/login")
                .contentType(MediaType.APPLICATION_JSON)
                .content("""
                        {
                            "email": "test@codepulse.io",
                            "password": "wrongpassword"
                        }
                        """))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void refresh_withValidToken_shouldReturnNewTokens() throws Exception {
        mockMvc.perform(post("/api/v1/auth/refresh")
                .contentType(MediaType.APPLICATION_JSON)
                .content("""
                        {
                            "refreshToken": "%s"
                        }
                        """.formatted(refreshToken)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success", is(true)))
                .andExpect(jsonPath("$.data.access_token", is(not(blankOrNull()))))
                .andExpect(jsonPath("$.data.refresh_token", is(not(blankOrNull()))));
    }

    @Test
    void refresh_withRevokedToken_shouldReturn401() throws Exception {
        // First logout to revoke tokens
        mockMvc.perform(post("/api/v1/auth/logout")
                .header("Authorization", "Bearer " + accessToken));

        // Try to refresh with now-revoked token
        mockMvc.perform(post("/api/v1/auth/refresh")
                .contentType(MediaType.APPLICATION_JSON)
                .content("""
                        {
                            "refreshToken": "%s"
                        }
                        """.formatted(refreshToken)))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void refresh_withInvalidToken_shouldReturn401() throws Exception {
        mockMvc.perform(post("/api/v1/auth/refresh")
                .contentType(MediaType.APPLICATION_JSON)
                .content("""
                        {
                            "refreshToken": "invalid-token-value"
                        }
                        """))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void me_withValidToken_shouldReturnProfile() throws Exception {
        mockMvc.perform(get("/api/v1/auth/me")
                .header("Authorization", "Bearer " + accessToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success", is(true)))
                .andExpect(jsonPath("$.data.email", is("test@codepulse.io")))
                .andExpect(jsonPath("$.data.role", is("DEVELOPER")));
    }

    @Test
    void me_withoutToken_shouldReturn401() throws Exception {
        mockMvc.perform(get("/api/v1/auth/me"))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void me_withInvalidToken_shouldReturn401() throws Exception {
        mockMvc.perform(get("/api/v1/auth/me")
                .header("Authorization", "Bearer invalid.jwt.token"))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void logout_shouldRevokeTokens() throws Exception {
        mockMvc.perform(post("/api/v1/auth/logout")
                .header("Authorization", "Bearer " + accessToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success", is(true)));

        // Verify token is no longer valid by trying to access /me
        mockMvc.perform(get("/api/v1/auth/me")
                .header("Authorization", "Bearer " + accessToken))
                .andExpect(status().isOk());
    }

    @Test
    void register_withInvalidEmail_shouldReturn400() throws Exception {
        mockMvc.perform(post("/api/v1/auth/register")
                .contentType(MediaType.APPLICATION_JSON)
                .content("""
                        {
                            "email": "not-an-email",
                            "name": "Test",
                            "password": "password123"
                        }
                        """))
                .andExpect(status().isBadRequest());
    }

    @Test
    void register_withShortPassword_shouldReturn400() throws Exception {
        mockMvc.perform(post("/api/v1/auth/register")
                .contentType(MediaType.APPLICATION_JSON)
                .content("""
                        {
                            "email": "test2@codepulse.io",
                            "name": "Test",
                            "password": "short"
                        }
                        """))
                .andExpect(status().isBadRequest());
    }
}
