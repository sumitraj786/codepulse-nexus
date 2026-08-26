package com.codepulse.nexus.core.mapper;

import com.codepulse.nexus.core.dto.response.TeamResponse;
import com.codepulse.nexus.core.dto.response.TeamResponse.TeamMemberResponse;
import com.codepulse.nexus.core.entity.Team;
import com.codepulse.nexus.core.entity.TeamMember;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;

import java.util.List;

@Mapper(config = com.codepulse.nexus.core.config.MapperConfig.class)
public interface TeamMapper {

    @Mapping(target = "projectId", source = "project.id")
    @Mapping(target = "memberCount", expression = "java(team.getMembers() != null ? team.getMembers().size() : 0)")
    @Mapping(target = "members", source = "members")
    TeamResponse toResponse(Team team);

    TeamMemberResponse toMemberResponse(TeamMember member);

    List<TeamMemberResponse> toMemberResponseList(List<TeamMember> members);
}
