package com.codepulse.nexus.reporting.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import org.hibernate.annotations.Immutable;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.UUID;

@Entity
@Immutable
@Table(name = "code_metrics")
public class CodeMetric {

    @Id
    @Column(name = "id", updatable = false, nullable = false)
    private UUID id;

    @Column(name = "task_id", nullable = false)
    private UUID taskId;

    @Column(name = "commits_count", nullable = false)
    private Integer commitsCount;

    @Column(name = "lines_added", nullable = false)
    private Integer linesAdded;

    @Column(name = "lines_deleted", nullable = false)
    private Integer linesDeleted;

    @Column(name = "files_changed", nullable = false)
    private Integer filesChanged;

    @Column(name = "pr_cycle_time_hours", precision = 8, scale = 2)
    private BigDecimal prCycleTimeHours;

    @Column(name = "review_comments", nullable = false)
    private Integer reviewComments;

    @Column(name = "measured_at", nullable = false)
    private Instant measuredAt;

    public UUID getId() { return id; }
    public UUID getTaskId() { return taskId; }
    public Integer getCommitsCount() { return commitsCount; }
    public Integer getLinesAdded() { return linesAdded; }
    public Integer getLinesDeleted() { return linesDeleted; }
    public Integer getFilesChanged() { return filesChanged; }
    public BigDecimal getPrCycleTimeHours() { return prCycleTimeHours; }
    public Integer getReviewComments() { return reviewComments; }
    public Instant getMeasuredAt() { return measuredAt; }
}
