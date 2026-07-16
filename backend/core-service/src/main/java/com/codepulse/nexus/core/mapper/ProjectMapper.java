package com.codepulse.nexus.core.mapper;

import com.codepulse.nexus.core.dto.request.CreateProjectRequest;
import com.codepulse.nexus.core.dto.request.UpdateProjectRequest;
import com.codepulse.nexus.core.dto.response.ProjectResponse;
import com.codepulse.nexus.core.entity.Project;
import com.codepulse.nexus.core.entity.enums.ProjectStatus;
import org.mapstruct.BeanMapping;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.MappingTarget;
import org.mapstruct.NullValuePropertyMappingStrategy;

@Mapper(config = com.codepulse.nexus.core.config.MapperConfig.class)
public interface ProjectMapper {

    @Mapping(target = "status", constant = "active")
    @Mapping(target = "teams", ignore = true)
    @Mapping(target = "sprints", ignore = true)
    @Mapping(target = "metadata", ignore = true)
    Project toEntity(CreateProjectRequest request);

    ProjectResponse toResponse(Project project);

    @BeanMapping(nullValuePropertyMappingStrategy = NullValuePropertyMappingStrategy.IGNORE)
    @Mapping(target = "teams", ignore = true)
    @Mapping(target = "sprints", ignore = true)
    @Mapping(target = "metadata", ignore = true)
    void updateEntity(@MappingTarget Project project, UpdateProjectRequest request);

    default ProjectStatus mapStringToStatus(String status) {
        if (status == null) return null;
        return ProjectStatus.valueOf(status);
    }
}
