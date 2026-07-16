package com.codepulse.nexus.core.dto.request;

import com.codepulse.nexus.core.entity.enums.SprintStatus;
import jakarta.validation.constraints.Size;
import java.time.LocalDate;

public record UpdateSprintRequest(
    @Size(max = 200) String name,
    @Size(max = 2000) String goal,
    SprintStatus status,
    LocalDate startDate,
    LocalDate endDate,
    Integer velocityPlanned,
    @Size(max = 10000) String retrospective
) {}
