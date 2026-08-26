package com.codepulse.nexus.core.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import java.time.LocalDate;

public record CreateProjectRequest(
    @NotBlank @Size(max = 200) String name,
    @Size(max = 4000) String description,
    @Size(max = 500) String repositoryUrl,
    LocalDate startDate,
    LocalDate endDate
) {}
