package com.codepulse.nexus.core.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.util.UUID;

public record CreateTeamRequest(
    @NotNull UUID projectId,
    @NotBlank @Size(max = 200) String name,
    UUID leadUserId,
    @Size(max = 4000) String description
) {}
