package com.codepulse.nexus.core.service;

import com.codepulse.nexus.core.dto.response.WorkloadResponse;
import com.codepulse.nexus.core.repository.TaskRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@Transactional(readOnly = true)
public class WorkloadService {

    private final TaskRepository taskRepository;

    public WorkloadService(TaskRepository taskRepository) {
        this.taskRepository = taskRepository;
    }

    public List<WorkloadResponse> getSprintWorkload(UUID sprintId) {
        return taskRepository.countActiveByAssignee(sprintId).stream()
                .map(row -> new WorkloadResponse(
                        (UUID) row[0],
                        (Long) row[1]))
                .collect(Collectors.toList());
    }
}
