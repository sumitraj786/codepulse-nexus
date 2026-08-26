package com.codepulse.nexus.core.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import java.util.UUID;

@Entity
@Table(name = "task_dependencies")
public class TaskDependency {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    @Column(name = "id", updatable = false, nullable = false)
    private UUID id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "task_id", nullable = false)
    private Task task;

    @Column(name = "depends_on_task_id", nullable = false)
    private UUID dependsOnTaskId;

    @Column(name = "dependency_type", length = 50)
    private String dependencyType = "blocks";

    protected TaskDependency() {}

    public TaskDependency(Task task, UUID dependsOnTaskId) {
        this.task = task;
        this.dependsOnTaskId = dependsOnTaskId;
    }

    public UUID getId() { return id; }
    public Task getTask() { return task; }
    public UUID getDependsOnTaskId() { return dependsOnTaskId; }
    public String getDependencyType() { return dependencyType; }

    public void setDependencyType(String dependencyType) { this.dependencyType = dependencyType; }
}
