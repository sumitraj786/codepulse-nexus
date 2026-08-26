package com.codepulse.nexus.core.service;

import com.codepulse.nexus.common.exception.ResourceNotFoundException;
import com.codepulse.nexus.core.dto.request.CreateTeamRequest;
import com.codepulse.nexus.core.dto.response.TeamResponse;
import com.codepulse.nexus.core.entity.Project;
import com.codepulse.nexus.core.entity.Team;
import com.codepulse.nexus.core.entity.TeamMember;
import com.codepulse.nexus.core.mapper.TeamMapper;
import com.codepulse.nexus.core.repository.ProjectRepository;
import com.codepulse.nexus.core.repository.TeamMemberRepository;
import com.codepulse.nexus.core.repository.TeamRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;

@Service
@Transactional(readOnly = true)
public class TeamService {

    private static final Logger log = LoggerFactory.getLogger(TeamService.class);

    private final TeamRepository teamRepository;
    private final TeamMemberRepository teamMemberRepository;
    private final ProjectRepository projectRepository;
    private final TeamMapper teamMapper;

    public TeamService(TeamRepository teamRepository, TeamMemberRepository teamMemberRepository,
                       ProjectRepository projectRepository, TeamMapper teamMapper) {
        this.teamRepository = teamRepository;
        this.teamMemberRepository = teamMemberRepository;
        this.projectRepository = projectRepository;
        this.teamMapper = teamMapper;
    }

    public List<TeamResponse> findByProjectId(UUID projectId) {
        return teamRepository.findByProjectIdOrderByNameAsc(projectId)
                .stream().map(teamMapper::toResponse).toList();
    }

    public TeamResponse findById(UUID id) {
        Team team = teamRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Team", id));
        return teamMapper.toResponse(team);
    }

    @Transactional
    public TeamResponse create(CreateTeamRequest request) {
        Project project = projectRepository.findById(request.projectId())
                .orElseThrow(() -> new ResourceNotFoundException("Project", request.projectId()));
        Team team = new Team(project, request.name().trim());
        team.setLeadUserId(request.leadUserId());
        team.setDescription(request.description());
        team = teamRepository.save(team);
        log.info("Team created: {} ({})", team.getName(), team.getId());
        return teamMapper.toResponse(team);
    }

    @Transactional
    public void delete(UUID id) {
        if (!teamRepository.existsById(id)) {
            throw new ResourceNotFoundException("Team", id);
        }
        teamRepository.deleteById(id);
        log.info("Team deleted: {}", id);
    }

    @Transactional
    public TeamResponse.TeamMemberResponse addMember(UUID teamId, UUID userId,
                                                      com.codepulse.nexus.core.entity.enums.TeamRole role) {
        Team team = teamRepository.findById(teamId)
                .orElseThrow(() -> new ResourceNotFoundException("Team", teamId));
        if (teamMemberRepository.existsByTeamIdAndUserId(teamId, userId)) {
            throw new com.codepulse.nexus.common.exception.DuplicateResourceException(
                    "TeamMember", "userId", userId.toString());
        }
        TeamMember member = new TeamMember(team, userId, role);
        member = teamMemberRepository.save(member);
        log.info("Member added to team {}: user {}", teamId, userId);
        return teamMapper.toMemberResponse(member);
    }

    @Transactional
    public void removeMember(UUID teamId, UUID userId) {
        TeamMember member = teamMemberRepository.findByTeamIdAndUserId(teamId, userId)
                .orElseThrow(() -> new ResourceNotFoundException("TeamMember", "userId", userId.toString()));
        teamMemberRepository.delete(member);
        log.info("Member removed from team {}: user {}", teamId, userId);
    }
}
