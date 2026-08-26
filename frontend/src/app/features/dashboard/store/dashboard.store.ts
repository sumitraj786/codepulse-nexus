import { Injectable, signal, computed, inject } from '@angular/core';
import { catchError, finalize, of } from 'rxjs';
import { DashboardApiService } from '../services/dashboard-api.service';
import {
  DashboardData,
  ProjectHealthReport,
  RiskTrendPoint,
  Recommendation,
} from '../models/dashboard.models';

@Injectable({ providedIn: 'root' })
export class DashboardStore {
  private api = inject(DashboardApiService);

  // state
  private healthReport = signal<ProjectHealthReport | null>(null);
  private riskTrend = signal<RiskTrendPoint[]>([]);
  private recommendations = signal<Recommendation[]>([]);
  private burnoutMatrix = signal<number[][]>([]);
  private burnoutXLabels = signal<string[]>([]);
  private burnoutYLabels = signal<string[]>([]);
  private loading = signal(false);
  private error = signal<string | null>(null);

  // derived
  readonly vm = computed<DashboardData>(() => ({
    healthReport: this.healthReport(),
    riskTrend: this.riskTrend(),
    recommendations: this.recommendations(),
    burnoutMatrix: this.burnoutMatrix(),
    burnoutLabels: { x: this.burnoutXLabels(), y: this.burnoutYLabels() },
    loading: this.loading(),
    error: this.error(),
  }));

  readonly riskDistribution = computed(() => {
    const report = this.healthReport();
    if (!report?.sprintSummaries?.length) return { low: 100, medium: 0, high: 0 };
    const total = report.sprintSummaries.length;
    const high = report.sprintSummaries.filter((s) => (s.completionPercentage ?? 0) < 40).length;
    const medium = report.sprintSummaries.filter(
      (s) => (s.completionPercentage ?? 0) >= 40 && (s.completionPercentage ?? 0) < 80,
    ).length;
    const low = total - high - medium;
    return {
      low: Math.round((low / total) * 100),
      medium: Math.round((medium / total) * 100),
      high: Math.round((high / total) * 100),
    };
  });

  readonly totalOverdue = computed(() =>
    this.healthReport()
      ?.sprintSummaries?.reduce((sum, s) => sum + (s.overdueTasks ?? 0), 0) ?? 0,
  );

  readonly totalBlocked = computed(() =>
    this.healthReport()
      ?.sprintSummaries?.reduce((sum, s) => sum + (s.blockedTasks ?? 0), 0) ?? 0,
  );

  readonly activeSprintCount = computed(
    () => this.healthReport()?.activeSprints ?? 0,
  );

  readonly deliveryScore = computed(() => this.healthReport()?.riskSummary?.riskScore ?? 0);
  readonly riskLevel = computed(() => this.healthReport()?.riskSummary?.riskLevel ?? 'low');

  load(): void {
    this.loading.set(true);
    this.error.set(null);

    this.api.getHealthReport().subscribe({
      next: (r) => this.healthReport.set(r),
      error: () => this.error.set('Failed to load health report'),
    });

    this.api.getRiskTrend().subscribe({
      next: (r) => this.riskTrend.set(r),
      error: () => {},
    });

    this.api.getRecommendations().subscribe({
      next: (r) => this.recommendations.set(r),
      error: () => {},
    });

    this.api.getBurnoutMatrix().subscribe({
      next: (r) => {
        this.burnoutMatrix.set(r.matrix);
        this.burnoutXLabels.set(r.xLabels);
        this.burnoutYLabels.set(r.yLabels);
      },
      error: () => {},
    });

    this.loading.set(false);
  }
}
