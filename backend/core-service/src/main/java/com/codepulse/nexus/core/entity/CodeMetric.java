package com.codepulse.nexus.core.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.math.BigDecimal;
import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "code_metrics")
public class CodeMetric {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    @Column(name = "id", updatable = false, nullable = false)
    private UUID id;

    @Column(name = "task_id", nullable = false)
    private UUID taskId;

    @Column(name = "commits_count", nullable = false)
    private Integer commitsCount = 0;

    @Column(name = "lines_added", nullable = false)
    private Integer linesAdded = 0;

    @Column(name = "lines_deleted", nullable = false)
    private Integer linesDeleted = 0;

    @Column(name = "files_changed", nullable = false)
    private Integer filesChanged = 0;

    @Column(name = "pr_cycle_time_hours", precision = 8, scale = 2)
    private BigDecimal prCycleTimeHours;

    @Column(name = "review_comments", nullable = false)
    private Integer reviewComments = 0;

    @Column(name = "measured_at", nullable = false)
    private Instant measuredAt = Instant.now();

    protected CodeMetric() {}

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
