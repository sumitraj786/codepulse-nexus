package com.codepulse.nexus.core.entity;

import com.codepulse.nexus.common.dto.BaseEntity;
import com.codepulse.nexus.core.entity.enums.SprintStatus;
import jakarta.persistence.CascadeType;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.OneToMany;
import jakarta.persistence.OrderBy;
import jakarta.persistence.Table;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "sprints")
public class Sprint extends BaseEntity {

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "project_id", nullable = false)
    private Project project;

    @Column(nullable = false, length = 200)
    private String name;

    @Column(columnDefinition = "TEXT")
    private String goal;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private SprintStatus status = SprintStatus.planned;

    @Column(name = "start_date", nullable = false)
    private LocalDate startDate;

    @Column(name = "end_date", nullable = false)
    private LocalDate endDate;

    @Column(name = "velocity_planned")
    private Integer velocityPlanned;

    @Column(name = "velocity_actual")
    private Integer velocityActual;

    @Column(columnDefinition = "TEXT")
    private String retrospective;

    @OneToMany(mappedBy = "sprint", cascade = CascadeType.ALL, orphanRemoval = true)
    @OrderBy("orderIndex ASC")
    private List<Task> tasks = new ArrayList<>();

    protected Sprint() {}

    public Sprint(Project project, String name, LocalDate startDate, LocalDate endDate) {
        this.project = project;
        this.name = name;
        this.startDate = startDate;
        this.endDate = endDate;
    }

    public Project getProject() { return project; }
    public String getName() { return name; }
    public String getGoal() { return goal; }
    public SprintStatus getStatus() { return status; }
    public LocalDate getStartDate() { return startDate; }
    public LocalDate getEndDate() { return endDate; }
    public Integer getVelocityPlanned() { return velocityPlanned; }
    public Integer getVelocityActual() { return velocityActual; }
    public String getRetrospective() { return retrospective; }
    public List<Task> getTasks() { return tasks; }

    public void setName(String name) { this.name = name; }
    public void setGoal(String goal) { this.goal = goal; }
    public void setStatus(SprintStatus status) { this.status = status; }
    public void setStartDate(LocalDate startDate) { this.startDate = startDate; }
    public void setEndDate(LocalDate endDate) { this.endDate = endDate; }
    public void setVelocityPlanned(Integer velocityPlanned) { this.velocityPlanned = velocityPlanned; }
    public void setVelocityActual(Integer velocityActual) { this.velocityActual = velocityActual; }
    public void setRetrospective(String retrospective) { this.retrospective = retrospective; }
}
