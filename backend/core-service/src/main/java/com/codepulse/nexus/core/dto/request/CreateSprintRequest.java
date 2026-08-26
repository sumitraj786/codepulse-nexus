package com.codepulse.nexus.core.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;
import java.time.LocalDate;
import java.util.UUID;

public record CreateSprintRequest(
    @NotNull UUID projectId,
    @NotBlank @Size(max = 200) String name,
    @Size(max = 2000) String goal,
    @NotNull LocalDate startDate,
    @NotNull LocalDate endDate,
    @Positive Integer velocityPlanned
) {}
