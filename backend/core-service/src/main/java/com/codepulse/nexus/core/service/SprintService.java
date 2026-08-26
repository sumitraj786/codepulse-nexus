package com.codepulse.nexus.core.service;

import com.codepulse.nexus.common.exception.ResourceNotFoundException;
import com.codepulse.nexus.core.dto.request.CreateSprintRequest;
import com.codepulse.nexus.core.dto.request.UpdateSprintRequest;
import com.codepulse.nexus.core.dto.response.SprintResponse;
import com.codepulse.nexus.core.entity.Project;
import com.codepulse.nexus.core.entity.Sprint;
import com.codepulse.nexus.core.entity.enums.SprintStatus;
import com.codepulse.nexus.core.mapper.SprintMapper;
import com.codepulse.nexus.core.repository.ProjectRepository;
import com.codepulse.nexus.core.repository.SprintRepository;
import com.codepulse.nexus.core.repository.TaskRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;

@Service
@Transactional(readOnly = true)
public class SprintService {

    private static final Logger log = LoggerFactory.getLogger(SprintService.class);

    private final SprintRepository sprintRepository;
    private final ProjectRepository projectRepository;
    private final TaskRepository taskRepository;
    private final SprintMapper sprintMapper;

    public SprintService(SprintRepository sprintRepository, ProjectRepository projectRepository,
                         TaskRepository taskRepository, SprintMapper sprintMapper) {
        this.sprintRepository = sprintRepository;
        this.projectRepository = projectRepository;
        this.taskRepository = taskRepository;
        this.sprintMapper = sprintMapper;
    }

    public List<SprintResponse> findByProjectId(UUID projectId) {
        return sprintRepository.findByProjectIdOrderByStartDateAsc(projectId)
                .stream().map(sprintMapper::toResponse).toList();
    }

    public SprintResponse findById(UUID id) {
        return sprintRepository.findById(id)
                .map(sprintMapper::toResponse)
                .orElseThrow(() -> new ResourceNotFoundException("Sprint", id));
    }

    @Transactional
    public SprintResponse create(CreateSprintRequest request) {
        Project project = projectRepository.findById(request.projectId())
                .orElseThrow(() -> new ResourceNotFoundException("Project", request.projectId()));

        if (request.startDate().isAfter(request.endDate())) {
            throw new IllegalArgumentException("Sprint start date must not be after end date");
        }

        int overlapping = sprintRepository.countOverlapping(
                request.projectId(), request.startDate(), request.endDate());
        if (overlapping > 0) {
            throw new IllegalArgumentException("Sprint dates overlap with existing planned or active sprints");
        }

        Sprint sprint = sprintMapper.toEntity(request);
        sprint.setProject(project);
        sprint = sprintRepository.save(sprint);
        log.info("Sprint created: {} ({})", sprint.getName(), sprint.getId());
        return sprintMapper.toResponse(sprint);
    }

    @Transactional
    public SprintResponse update(UUID id, UpdateSprintRequest request) {
        Sprint sprint = sprintRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Sprint", id));
        sprintMapper.updateEntity(sprint, request);
        sprint = sprintRepository.save(sprint);
        return sprintMapper.toResponse(sprint);
    }

    @Transactional
    public SprintResponse startSprint(UUID id) {
        Sprint sprint = sprintRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Sprint", id));
        if (sprint.getStatus() != SprintStatus.planned) {
            throw new IllegalArgumentException("Only planned sprints can be started");
        }
        sprint.setStatus(SprintStatus.active);
        sprint = sprintRepository.save(sprint);
        log.info("Sprint started: {} ({})", sprint.getName(), sprint.getId());
        return sprintMapper.toResponse(sprint);
    }

    @Transactional
    public SprintResponse completeSprint(UUID id) {
        Sprint sprint = sprintRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Sprint", id));
        if (sprint.getStatus() != SprintStatus.active) {
            throw new IllegalArgumentException("Only active sprints can be completed");
        }
        sprint.setStatus(SprintStatus.completed);
        int completedCount = taskRepository.countBySprintIdAndStatus(id,
                com.codepulse.nexus.core.entity.enums.TaskStatus.done);
        sprint.setVelocityActual(completedCount);
        sprint = sprintRepository.save(sprint);
        log.info("Sprint completed: {} ({}) — velocity: {}", sprint.getName(), sprint.getId(), completedCount);
        return sprintMapper.toResponse(sprint);
    }

    @Transactional
    public void delete(UUID id) {
        if (!sprintRepository.existsById(id)) {
            throw new ResourceNotFoundException("Sprint", id);
        }
        sprintRepository.deleteById(id);
        log.info("Sprint deleted: {}", id);
    }
}
