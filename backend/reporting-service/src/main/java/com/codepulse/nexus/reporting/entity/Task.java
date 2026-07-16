package com.codepulse.nexus.reporting.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import org.hibernate.annotations.Immutable;

import java.time.Instant;
import java.util.UUID;

@Entity
@Immutable
@Table(name = "tasks")
public class Task {

    @Id
    @Column(name = "id", updatable = false, nullable = false)
    private UUID id;

    @Column(name = "sprint_id")
    private UUID sprintId;

    @Column(name = "assignee_id")
    private UUID assigneeId;

    @Column(nullable = false, length = 500)
    private String title;

    @Column(nullable = false, length = 20)
    private String status;

    @Column(name = "story_points")
    private Integer storyPoints;

    @Column(nullable = false)
    private Boolean blocked;

    @Column(name = "started_at")
    private Instant startedAt;

    @Column(name = "completed_at")
    private Instant completedAt;

    public UUID getId() { return id; }
    public UUID getSprintId() { return sprintId; }
    public UUID getAssigneeId() { return assigneeId; }
    public String getTitle() { return title; }
    public String getStatus() { return status; }
    public Integer getStoryPoints() { return storyPoints; }
    public Boolean getBlocked() { return blocked; }
    public Instant getStartedAt() { return startedAt; }
    public Instant getCompletedAt() { return completedAt; }
}
