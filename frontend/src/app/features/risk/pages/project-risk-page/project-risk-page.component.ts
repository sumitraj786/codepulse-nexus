import { Component, OnInit, inject, computed } from '@angular/core';
import { RiskStore } from '../../store/risk.store';
import { RadarChartComponent } from '@shared/components/radar-chart/radar-chart.component';
import { HeatmapChartComponent } from '@shared/components/heatmap-chart/heatmap-chart.component';
import { TrendChartComponent } from '@shared/components/trend-chart/trend-chart.component';
import { RiskDependencyGraphWidget } from '../../widgets/risk-dependency-graph/risk-dependency-graph.widget';
import { StatCardComponent } from '@shared/components/stat-card/stat-card.component';
import { SkeletonLoaderComponent } from '@shared/components/skeleton-loader/skeleton-loader.component';

@Component({
  selector: 'app-project-risk-page',
  standalone: true,
  imports: [
    RadarChartComponent, HeatmapChartComponent,
    RiskDependencyGraphWidget, StatCardComponent, SkeletonLoaderComponent,
  ],
  template: `
    <div class="max-w-7xl mx-auto space-y-6">
      <div class="flex items-center justify-between">
        <div>
          <h1 class="text-2xl font-semibold" style="color: var(--text-primary);">Project Risk Profile</h1>
          <p class="text-sm mt-1" style="color: var(--text-muted);">Comprehensive risk analysis across all dimensions</p>
        </div>
        <button (click)="store.loadProject()" class="px-4 py-2 rounded-lg text-sm font-medium" style="background: var(--accent-primary); color: white;">Refresh</button>
      </div>

      @if (store.projectVm().error; as err) {
        <div class="flex items-center gap-3 px-4 py-3 rounded-xl text-sm" style="background: rgba(225,112,85,0.15); color: var(--accent-danger);">
          <span>⚠</span><span class="flex-1">{{ err }}</span>
          <button (click)="store.loadProject()" class="underline">Retry</button>
        </div>
      }

      <!-- Summary cards -->
      @if (store.projectVm().loading) {
        <div class="grid grid-cols-2 lg:grid-cols-4 gap-4">
          @for (_ of [1,2,3,4]; track $index) { <app-skeleton-loader type="card" /> }
        </div>
      } @else {
        <div class="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <app-stat-card title="Project Health" value="--" icon="◈" status="healthy" />
          <app-stat-card title="Active Sprints" [value]="store.projectVm().health?.activeSprints ?? 0" icon="◈" />
          <app-stat-card title="Risk Score" [value]="store.projectVm().health?.riskSummary?.riskScore ?? 0" icon="⬡" [unit]="'%'" [status]="projectRiskStatus()" />
          <app-stat-card title="Delay Prob." [value]="store.projectVm().health?.riskSummary?.delayProbability ?? 0" icon="⏱" [unit]="'%'" />
        </div>
      }

      <!-- Radar + Heatmap -->
      <div class="grid gap-6 grid-cols-1 lg:grid-cols-2">
        @if (store.projectVm().loading) {
          <app-skeleton-loader type="chart" />
          <app-skeleton-loader type="chart" />
        } @else {
          <!-- Radar: multi-dimensional risk -->
          <div class="glass-card p-4">
            <span class="overline block mb-2" style="color: var(--text-secondary);">Multi-Dimensional Risk</span>
            <app-radar-chart
              [indicators]="projectRadarIndicators"
              [values]="projectRadarValues"
              [height]="280"
            />
          </div>

          <!-- Heatmap: sprint member burnout -->
          <app-heatmap-chart
            [matrixData]="heatmapMatrix"
            [xLabels]="heatmapXLabels"
            [yLabels]="heatmapYLabels"
            title="Sprint × Risk Severity"
            [height]="300"
          />
        }
      </div>

      <!-- Full-width: Risk Dependency Network -->
      @if (store.projectVm().loading) {
        <app-skeleton-loader type="chart" />
      } @else {
        <widget-risk-dependency-graph
          [nodes]="store.projectVm().graph?.nodes ?? []"
          [links]="store.projectVm().graph?.links ?? []"
          [loading]="store.projectVm().loading"
        />
      }
    </div>
  `,
  styles: [':host { display: block; min-height: 100%; }'],
})
export class ProjectRiskPageComponent implements OnInit {
  protected readonly store = inject(RiskStore);

  protected readonly projectRadarIndicators = [
    { name: 'Sprint Health', max: 100 },
    { name: 'Team Velocity', max: 100 },
    { name: 'Code Quality', max: 100 },
    { name: 'Dependency Risk', max: 100 },
    { name: 'Resource Load', max: 100 },
  ];

  protected readonly projectRadarValues = [42, 68, 55, 30, 45];

  protected readonly heatmapMatrix = [
    [25, 40, 55, 30],
    [60, 45, 70, 50],
    [35, 30, 25, 20],
    [80, 75, 85, 78],
  ];

  protected readonly heatmapXLabels = ['Sprint 24', 'Sprint 25', 'Sprint 26', 'Sprint 27'];
  protected readonly heatmapYLabels = ['Platform', 'API', 'Frontend', 'ML'];

  protected projectRiskStatus = () =>
    (this.store.projectVm().health?.riskSummary?.riskScore ?? 0) >= 70 ? 'critical'
    : (this.store.projectVm().health?.riskSummary?.riskScore ?? 0) >= 40 ? 'warning'
    : 'healthy';

  ngOnInit(): void {
    this.store.loadProject();
  }
}
