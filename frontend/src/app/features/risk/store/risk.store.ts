import { Injectable, signal, computed, inject } from '@angular/core';
import { RiskApiService } from '../services/risk-api.service';
import {
  ProjectHealthReport,
  SprintReport,
  SprintRiskResponse,
  RiskTrendPoint,
  RiskGraph,
  RiskOverviewData,
  SprintRiskData,
  ProjectRiskData,
} from '../models/risk.models';

@Injectable({ providedIn: 'root' })
export class RiskStore {
  private api = inject(RiskApiService);

  // -- overview state --
  private healthReport = signal<ProjectHealthReport | null>(null);
  private riskTrend = signal<RiskTrendPoint[]>([]);
  private overviewLoading = signal(false);
  private overviewError = signal<string | null>(null);

  // -- sprint state --
  private sprintReport = signal<SprintReport | null>(null);
  private sprintPrediction = signal<SprintRiskResponse | null>(null);
  private sprintLoading = signal(false);
  private sprintError = signal<string | null>(null);

  // -- project state --
  private projectHealth = signal<ProjectHealthReport | null>(null);
  private riskGraph = signal<RiskGraph | null>(null);
  private projectLoading = signal(false);
  private projectError = signal<string | null>(null);

  // ---- Computed: Overview ----

  readonly overviewVm = computed<RiskOverviewData>(() => {
    const report = this.healthReport();
    const sprintSummaries = report?.sprintSummaries ?? [];
    const total = sprintSummaries.length || 1;
    const high = sprintSummaries.filter((s) => (s.completionPercentage ?? 100) < 40).length;
    const medium = sprintSummaries.filter(
      (s) => (s.completionPercentage ?? 100) >= 40 && (s.completionPercentage ?? 100) < 80,
    ).length;
    const low = total - high - medium;
    return {
      totalRisks: total,
      highCount: high,
      mediumCount: medium,
      lowCount: low,
      trend: this.riskTrend(),
      loading: this.overviewLoading(),
      error: this.overviewError(),
    };
  });

  readonly pieData = computed(() => {
    const vm = this.overviewVm();
    return [
      { name: 'Low Risk', value: vm.lowCount, itemStyle: { color: '#00B894' } },
      { name: 'Medium Risk', value: vm.mediumCount, itemStyle: { color: '#FDCB6E' } },
      { name: 'High Risk', value: vm.highCount, itemStyle: { color: '#E17055' } },
    ];
  });

  // ---- Computed: Sprint ----

  readonly sprintVm = computed<SprintRiskData>(() => ({
    report: this.sprintReport(),
    prediction: this.sprintPrediction(),
    loading: this.sprintLoading(),
    error: this.sprintError(),
  }));

  readonly sprintRadarIndicators = computed(() => {
    const factors = this.sprintPrediction()?.factors;
    if (!factors) return [];
    const maxVal = Math.max(...Object.values(factors), 100);
    return Object.entries(factors).map(([name]) => ({
      name,
      max: maxVal,
    }));
  });

  readonly sprintRadarValues = computed(() => {
    const factors = this.sprintPrediction()?.factors;
    return factors ? Object.values(factors) : [];
  });

  // ---- Computed: Project ----

  readonly projectVm = computed<ProjectRiskData>(() => ({
    health: this.projectHealth(),
    teamVelocity: null,
    graph: this.riskGraph(),
    loading: this.projectLoading(),
    error: this.projectError(),
  }));

  // ---- Loaders ----

  loadOverview(): void {
    this.overviewLoading.set(true);
    this.overviewError.set(null);
    this.api.getHealthReport().subscribe({
      next: (r) => this.healthReport.set(r),
      error: () => this.overviewError.set('Failed to load risk overview'),
    });
    this.api.getRiskTrend().subscribe({
      next: (r) => this.riskTrend.set(r),
      error: () => {},
      complete: () => this.overviewLoading.set(false),
    });
  }

  loadSprint(sprintId: string): void {
    this.sprintLoading.set(true);
    this.sprintError.set(null);
    this.api.getSprintReport(sprintId).subscribe({
      next: (r) => this.sprintReport.set(r),
      error: () => {},
    });
    this.api.getSprintRisk(sprintId).subscribe({
      next: (r) => this.sprintPrediction.set(r),
      error: () => {},
      complete: () => this.sprintLoading.set(false),
    });
  }

  loadProject(): void {
    this.projectLoading.set(true);
    this.projectError.set(null);
    this.api.getHealthReport().subscribe({
      next: (r) => this.projectHealth.set(r),
      error: () => {},
    });
    this.api.getRiskGraph().subscribe({
      next: (r) => this.riskGraph.set(r),
      error: () => {},
      complete: () => this.projectLoading.set(false),
    });
  }
}
