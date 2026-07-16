package com.codepulse.nexus.core.service;

import com.codepulse.nexus.common.dto.pagination.PageResponseDto;
import com.codepulse.nexus.common.exception.ResourceNotFoundException;
import com.codepulse.nexus.core.dto.request.CreateTaskRequest;
import com.codepulse.nexus.core.dto.request.UpdateTaskRequest;
import com.codepulse.nexus.core.dto.request.UpdateTaskStatusRequest;
import com.codepulse.nexus.core.dto.response.TaskResponse;
import com.codepulse.nexus.core.entity.Sprint;
import com.codepulse.nexus.core.entity.Task;
import com.codepulse.nexus.core.entity.TaskDependency;
import com.codepulse.nexus.core.entity.enums.TaskStatus;
import com.codepulse.nexus.core.mapper.TaskMapper;
import com.codepulse.nexus.core.repository.SprintRepository;
import com.codepulse.nexus.core.repository.TaskDependencyRepository;
import com.codepulse.nexus.core.repository.TaskRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.List;
import java.util.UUID;

@Service
@Transactional(readOnly = true)
public class TaskService {

    private static final Logger log = LoggerFactory.getLogger(TaskService.class);

    private final TaskRepository taskRepository;
    private final SprintRepository sprintRepository;
    private final TaskDependencyRepository taskDependencyRepository;
    private final TaskMapper taskMapper;

    public TaskService(TaskRepository taskRepository, SprintRepository sprintRepository,
                       TaskDependencyRepository taskDependencyRepository, TaskMapper taskMapper) {
        this.taskRepository = taskRepository;
        this.sprintRepository = sprintRepository;
        this.taskDependencyRepository = taskDependencyRepository;
        this.taskMapper = taskMapper;
    }

    public PageResponseDto<TaskResponse> findBySprintId(UUID sprintId, Pageable pageable) {
        Page<Task> page = taskRepository.findBySprintId(sprintId, pageable);
        return PageResponseDto.from(page.map(taskMapper::toResponse));
    }

    public TaskResponse findById(UUID id) {
        return taskRepository.findById(id)
                .map(taskMapper::toResponse)
                .orElseThrow(() -> new ResourceNotFoundException("Task", id));
    }

    public List<TaskResponse> findByAssigneeId(UUID assigneeId) {
        return taskRepository.findByAssigneeId(assigneeId)
                .stream().map(taskMapper::toResponse).toList();
    }

    @Transactional
    public TaskResponse create(CreateTaskRequest request) {
        Sprint sprint = sprintRepository.findById(request.sprintId())
                .orElseThrow(() -> new ResourceNotFoundException("Sprint", request.sprintId()));

        Task task = taskMapper.toEntity(request);
        task.setSprint(sprint);

        if (request.parentTaskId() != null) {
            Task parent = taskRepository.findById(request.parentTaskId())
                    .orElseThrow(() -> new ResourceNotFoundException("Task", request.parentTaskId()));
            task.setParentTask(parent);
        }

        task = taskRepository.save(task);
        log.info("Task created: {} ({})", task.getTitle(), task.getId());
        return taskMapper.toResponse(task);
    }

    @Transactional
    public TaskResponse update(UUID id, UpdateTaskRequest request) {
        Task task = taskRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Task", id));

        if (request.title() != null) task.setTitle(request.title());
        if (request.description() != null) task.setDescription(request.description());
        if (request.type() != null) task.setType(request.type());
        if (request.priority() != null) task.setPriority(request.priority());
        if (request.storyPoints() != null) task.setStoryPoints(request.storyPoints());
        if (request.assigneeId() != null) task.setAssigneeId(request.assigneeId());

        task = taskRepository.save(task);
        return taskMapper.toResponse(task);
    }

    @Transactional
    public TaskResponse updateStatus(UUID id, UpdateTaskStatusRequest request) {
        Task task = taskRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Task", id));
        TaskStatus currentStatus = task.getStatus();
        TaskStatus newStatus = request.status();

        if (currentStatus == newStatus) {
            return taskMapper.toResponse(task);
        }

        validateTransition(currentStatus, newStatus, task);

        task.setStatus(newStatus);

        if (newStatus == TaskStatus.in_progress && task.getStartedAt() == null) {
            task.setStartedAt(Instant.now());
        }

        if (newStatus == TaskStatus.done) {
            task.setCompletedAt(Instant.now());
        }

        if (newStatus == TaskStatus.blocked) {
            task.setBlocked(true);
            task.setBlockedReason(request.blockedReason());
        }

        if (newStatus == TaskStatus.todo && task.getBlocked()) {
            task.setBlocked(false);
            task.setBlockedReason(null);
        }

        task = taskRepository.save(task);
        log.debug("Task {} status: {} → {}", id, currentStatus, newStatus);
        return taskMapper.toResponse(task);
    }

    @Transactional
    public void delete(UUID id) {
        if (!taskRepository.existsById(id)) {
            throw new ResourceNotFoundException("Task", id);
        }
        taskRepository.deleteById(id);
        log.info("Task deleted: {}", id);
    }

    @Transactional
    public void addDependency(UUID taskId, UUID dependsOnTaskId) {
        if (taskId.equals(dependsOnTaskId)) {
            throw new IllegalArgumentException("A task cannot depend on itself");
        }
        Task task = taskRepository.findById(taskId)
                .orElseThrow(() -> new ResourceNotFoundException("Task", taskId));
        if (!taskRepository.existsById(dependsOnTaskId)) {
            throw new ResourceNotFoundException("Task", dependsOnTaskId);
        }
        if (taskDependencyRepository.existsByTaskIdAndDependsOnTaskId(taskId, dependsOnTaskId)) {
            throw new IllegalArgumentException("Dependency already exists");
        }
        TaskDependency dependency = new TaskDependency(task, dependsOnTaskId);
        taskDependencyRepository.save(dependency);
        log.info("Dependency added: task {} depends on {}", taskId, dependsOnTaskId);
    }

    @Transactional
    public void removeDependency(UUID taskId, UUID dependsOnTaskId) {
        taskDependencyRepository.deleteByTaskIdAndDependsOnTaskId(taskId, dependsOnTaskId);
        log.info("Dependency removed: task {} no longer depends on {}", taskId, dependsOnTaskId);
    }

    private void validateTransition(TaskStatus from, TaskStatus to, Task task) {
        boolean valid = switch (from) {
            case backlog   -> to == TaskStatus.todo || to == TaskStatus.cancelled;
            case todo      -> to == TaskStatus.in_progress || to == TaskStatus.cancelled || to == TaskStatus.blocked;
            case in_progress -> to == TaskStatus.in_review || to == TaskStatus.todo
                             || to == TaskStatus.cancelled || to == TaskStatus.blocked;
            case in_review -> to == TaskStatus.done || to == TaskStatus.in_progress
                            || to == TaskStatus.cancelled;
            case blocked   -> to == TaskStatus.todo || to == TaskStatus.cancelled;
            case done      -> false;
            case cancelled -> false;
        };

        if (!valid) {
            throw new IllegalStateException(
                    "Invalid status transition: " + from + " → " + to);
        }

        if (to == TaskStatus.done && task.getBlocked()) {
            throw new IllegalStateException("Cannot complete a blocked task");
        }
    }
}
