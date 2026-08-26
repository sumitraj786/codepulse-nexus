package com.codepulse.nexus.core.service;

import com.codepulse.nexus.common.dto.pagination.PageResponseDto;
import com.codepulse.nexus.common.exception.DuplicateResourceException;
import com.codepulse.nexus.common.exception.ResourceNotFoundException;
import com.codepulse.nexus.core.dto.request.CreateProjectRequest;
import com.codepulse.nexus.core.dto.request.UpdateProjectRequest;
import com.codepulse.nexus.core.dto.response.ProjectResponse;
import com.codepulse.nexus.core.entity.Project;
import com.codepulse.nexus.core.mapper.ProjectMapper;
import com.codepulse.nexus.core.repository.ProjectRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;

@Service
@Transactional(readOnly = true)
public class ProjectService {

    private static final Logger log = LoggerFactory.getLogger(ProjectService.class);

    private final ProjectRepository projectRepository;
    private final ProjectMapper projectMapper;

    public ProjectService(ProjectRepository projectRepository, ProjectMapper projectMapper) {
        this.projectRepository = projectRepository;
        this.projectMapper = projectMapper;
    }

    public PageResponseDto<ProjectResponse> findAll(Pageable pageable) {
        Page<Project> page = projectRepository.findAll(pageable);
        return PageResponseDto.from(page.map(projectMapper::toResponse));
    }

    public List<ProjectResponse> findAllActive() {
        return projectRepository.findByStatusOrderByUpdatedAtDesc(
                com.codepulse.nexus.core.entity.enums.ProjectStatus.active)
                .stream().map(projectMapper::toResponse).toList();
    }

    public ProjectResponse findById(UUID id) {
        return projectRepository.findById(id)
                .map(projectMapper::toResponse)
                .orElseThrow(() -> new ResourceNotFoundException("Project", id));
    }

    @Transactional
    public ProjectResponse create(CreateProjectRequest request) {
        if (projectRepository.existsByNameIgnoreCase(request.name().trim())) {
            throw new DuplicateResourceException("Project", "name", request.name());
        }
        Project project = projectMapper.toEntity(request);
        project = projectRepository.save(project);
        log.info("Project created: {} ({})", project.getName(), project.getId());
        return projectMapper.toResponse(project);
    }

    @Transactional
    public ProjectResponse update(UUID id, UpdateProjectRequest request) {
        Project project = projectRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Project", id));
        if (request.name() != null && !request.name().equalsIgnoreCase(project.getName())
                && projectRepository.existsByNameIgnoreCase(request.name())) {
            throw new DuplicateResourceException("Project", "name", request.name());
        }
        projectMapper.updateEntity(project, request);
        project = projectRepository.save(project);
        return projectMapper.toResponse(project);
    }

    @Transactional
    public void delete(UUID id) {
        if (!projectRepository.existsById(id)) {
            throw new ResourceNotFoundException("Project", id);
        }
        projectRepository.deleteById(id);
        log.info("Project deleted: {}", id);
    }
}
