package com.codepulse.nexus.core.mapper;

import com.codepulse.nexus.core.dto.request.CreateSprintRequest;
import com.codepulse.nexus.core.dto.response.SprintResponse;
import com.codepulse.nexus.core.entity.Sprint;
import org.mapstruct.BeanMapping;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.MappingTarget;
import org.mapstruct.NullValuePropertyMappingStrategy;

@Mapper(config = com.codepulse.nexus.core.config.MapperConfig.class)
public interface SprintMapper {

    @Mapping(target = "status", constant = "planned")
    @Mapping(target = "tasks", ignore = true)
    @Mapping(target = "velocityActual", ignore = true)
    @Mapping(target = "retrospective", ignore = true)
    Sprint toEntity(CreateSprintRequest request);

    @Mapping(target = "projectId", source = "project.id")
    @Mapping(target = "taskCount", expression = "java(sprint.getTasks() != null ? sprint.getTasks().size() : 0)")
    @Mapping(target = "completedTaskCount", expression = "java((int)sprint.getTasks().stream().filter(t -> t.getStatus() == com.codepulse.nexus.core.entity.enums.TaskStatus.done).count())")
    SprintResponse toResponse(Sprint sprint);

    @BeanMapping(nullValuePropertyMappingStrategy = NullValuePropertyMappingStrategy.IGNORE)
    @Mapping(target = "project", ignore = true)
    @Mapping(target = "tasks", ignore = true)
    void updateEntity(@MappingTarget Sprint sprint, com.codepulse.nexus.core.dto.request.UpdateSprintRequest request);
}
