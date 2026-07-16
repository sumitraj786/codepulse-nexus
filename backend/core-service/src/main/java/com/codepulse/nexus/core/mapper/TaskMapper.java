package com.codepulse.nexus.core.mapper;

import com.codepulse.nexus.core.dto.request.CreateTaskRequest;
import com.codepulse.nexus.core.dto.response.TaskResponse;
import com.codepulse.nexus.core.entity.Task;
import com.codepulse.nexus.core.entity.TaskDependency;
import org.mapstruct.AfterMapping;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.MappingTarget;

import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Mapper(config = com.codepulse.nexus.core.config.MapperConfig.class)
public interface TaskMapper {

    @Mapping(target = "status", constant = "backlog")
    @Mapping(target = "blocked", constant = "false")
    @Mapping(target = "sprint", ignore = true)
    @Mapping(target = "parentTask", ignore = true)
    @Mapping(target = "startedAt", ignore = true)
    @Mapping(target = "completedAt", ignore = true)
    @Mapping(target = "reviewStatus", ignore = true)
    @Mapping(target = "prUrl", ignore = true)
    @Mapping(target = "blockedReason", ignore = true)
    @Mapping(target = "dependencies", ignore = true)
    Task toEntity(CreateTaskRequest request);

    @Mapping(target = "sprintId", source = "sprint.id")
    @Mapping(target = "parentTaskId", source = "parentTask.id")
    TaskResponse toResponse(Task task);

    @AfterMapping
    default void setDependencyIds(@MappingTarget TaskResponse.TaskResponseBuilder builder, Task task) {
        if (task.getDependencies() != null) {
            List<UUID> depIds = task.getDependencies().stream()
                    .map(TaskDependency::getDependsOnTaskId)
                    .collect(Collectors.toList());
            builder.dependencyIds(depIds);
        }
    }
}
