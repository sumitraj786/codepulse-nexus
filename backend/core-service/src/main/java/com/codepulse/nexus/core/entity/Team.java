package com.codepulse.nexus.core.entity;

import com.codepulse.nexus.common.dto.BaseEntity;
import jakarta.persistence.CascadeType;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.OneToMany;
import jakarta.persistence.Table;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

@Entity
@Table(name = "teams")
public class Team extends BaseEntity {

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "project_id", nullable = false)
    private Project project;

    @Column(nullable = false, length = 200)
    private String name;

    @Column(name = "lead_user_id")
    private UUID leadUserId;

    @Column(columnDefinition = "TEXT")
    private String description;

    @OneToMany(mappedBy = "team", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<TeamMember> members = new ArrayList<>();

    protected Team() {}

    public Team(Project project, String name) {
        this.project = project;
        this.name = name;
    }

    public Project getProject() { return project; }
    public String getName() { return name; }
    public UUID getLeadUserId() { return leadUserId; }
    public String getDescription() { return description; }
    public List<TeamMember> getMembers() { return members; }

    public void setName(String name) { this.name = name; }
    public void setLeadUserId(UUID leadUserId) { this.leadUserId = leadUserId; }
    public void setDescription(String description) { this.description = description; }
    public void setProject(Project project) { this.project = project; }
}
