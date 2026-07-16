package com.codepulse.nexus.core.entity;

import com.codepulse.nexus.common.dto.BaseEntity;
import com.codepulse.nexus.core.entity.enums.Priority;
import com.codepulse.nexus.core.entity.enums.ReviewStatus;
import com.codepulse.nexus.core.entity.enums.TaskStatus;
import com.codepulse.nexus.core.entity.enums.TaskType;
import jakarta.persistence.CascadeType;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.OneToMany;
import jakarta.persistence.Table;
import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

@Entity
@Table(name = "tasks")
public class Task extends BaseEntity {

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "sprint_id")
    private Sprint sprint;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "parent_task_id")
    private Task parentTask;

    @Column(name = "assignee_id")
    private UUID assigneeId;

    @Column(nullable = false, length = 500)
    private String title;

    @Column(columnDefinition = "TEXT")
    private String description;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private TaskType type = TaskType.task;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private TaskStatus status = TaskStatus.backlog;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private Priority priority = Priority.medium;

    @Column(name = "story_points")
    private Integer storyPoints;

    @Column(name = "order_index", nullable = false)
    private Integer orderIndex = 0;

    @Enumerated(EnumType.STRING)
    @Column(name = "review_status")
    private ReviewStatus reviewStatus;

    @Column(name = "pr_url", length = 500)
    private String prUrl;

    @Column(nullable = false)
    private Boolean blocked = false;

    @Column(name = "blocked_reason", columnDefinition = "TEXT")
    private String blockedReason;

    @Column(name = "started_at")
    private Instant startedAt;

    @Column(name = "completed_at")
    private Instant completedAt;

    @OneToMany(mappedBy = "task", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<TaskDependency> dependencies = new ArrayList<>();

    protected Task() {}

    public Sprint getSprint() { return sprint; }
    public Task getParentTask() { return parentTask; }
    public UUID getAssigneeId() { return assigneeId; }
    public String getTitle() { return title; }
    public String getDescription() { return description; }
    public TaskType getType() { return type; }
    public TaskStatus getStatus() { return status; }
    public Priority getPriority() { return priority; }
    public Integer getStoryPoints() { return storyPoints; }
    public Integer getOrderIndex() { return orderIndex; }
    public ReviewStatus getReviewStatus() { return reviewStatus; }
    public String getPrUrl() { return prUrl; }
    public Boolean getBlocked() { return blocked; }
    public String getBlockedReason() { return blockedReason; }
    public Instant getStartedAt() { return startedAt; }
    public Instant getCompletedAt() { return completedAt; }
    public List<TaskDependency> getDependencies() { return dependencies; }

    public void setSprint(Sprint sprint) { this.sprint = sprint; }
    public void setParentTask(Task parentTask) { this.parentTask = parentTask; }
    public void setAssigneeId(UUID assigneeId) { this.assigneeId = assigneeId; }
    public void setTitle(String title) { this.title = title; }
    public void setDescription(String description) { this.description = description; }
    public void setType(TaskType type) { this.type = type; }
    public void setStatus(TaskStatus status) { this.status = status; }
    public void setPriority(Priority priority) { this.priority = priority; }
    public void setStoryPoints(Integer storyPoints) { this.storyPoints = storyPoints; }
    public void setOrderIndex(Integer orderIndex) { this.orderIndex = orderIndex; }
    public void setReviewStatus(ReviewStatus reviewStatus) { this.reviewStatus = reviewStatus; }
    public void setPrUrl(String prUrl) { this.prUrl = prUrl; }
    public void setBlocked(Boolean blocked) { this.blocked = blocked; }
    public void setBlockedReason(String blockedReason) { this.blockedReason = blockedReason; }
    public void setStartedAt(Instant startedAt) { this.startedAt = startedAt; }
    public void setCompletedAt(Instant completedAt) { this.completedAt = completedAt; }
}
