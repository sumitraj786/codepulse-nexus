package com.codepulse.nexus.core.dto.request;

import com.codepulse.nexus.core.entity.enums.ProjectStatus;
import jakarta.validation.constraints.Size;
import java.time.LocalDate;

public record UpdateProjectRequest(
    @Size(max = 200) String name,
    @Size(max = 4000) String description,
    @Size(max = 500) String repositoryUrl,
    ProjectStatus status,
    LocalDate startDate,
    LocalDate endDate
) {}
