import { Component, OnInit, inject } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { RiskStore } from '../../store/risk.store';
import { GaugeChartComponent } from '@shared/components/gauge-chart/gauge-chart.component';
import { RadarChartComponent } from '@shared/components/radar-chart/radar-chart.component';
import { TrendChartComponent } from '@shared/components/trend-chart/trend-chart.component';
import { StatCardComponent } from '@shared/components/stat-card/stat-card.component';
import { BadgeComponent } from '@shared/components/badge/badge.component';
import { SkeletonLoaderComponent } from '@shared/components/skeleton-loader/skeleton-loader.component';

@Component({
  selector: 'app-sprint-risk-page',
  standalone: true,
  imports: [
    GaugeChartComponent, RadarChartComponent, TrendChartComponent,
    StatCardComponent, BadgeComponent, SkeletonLoaderComponent,
  ],
  template: `
    <div class="max-w-7xl mx-auto space-y-6">
      <!-- Header -->
      <div class="flex items-start justify-between">
        <div>
          <div class="flex items-center gap-3">
            <h1 class="text-2xl font-semibold" style="color: var(--text-primary);">Sprint Risk Analysis</h1>
            <app-badge [variant]="store.sprintVm().prediction?.riskLevel ?? 'low'" [label]="store.sprintVm().prediction?.riskLevel ?? 'unknown'" />
          </div>
          <p class="text-sm mt-1" style="color: var(--text-muted);">Sprint {{ sprintId }}</p>
        </div>
      </div>

      <!-- Error -->
      @if (store.sprintVm().error; as err) {
        <div class="flex items-center gap-3 px-4 py-3 rounded-xl text-sm" style="background: rgba(225,112,85,0.15); color: var(--accent-danger);">
          <span>⚠</span><span class="flex-1">{{ err }}</span>
          <button (click)="store.loadSprint(sprintId)" class="underline">Retry</button>
        </div>
      }

      <!-- Metric cards row -->
      @if (store.sprintVm().loading) {
        <div class="grid grid-cols-2 lg:grid-cols-4 gap-4">
          @for (_ of [1,2,3,4]; track $index) { <app-skeleton-loader type="card" /> }
        </div>
      } @else {
        <div class="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <app-stat-card title="Risk Score" [value]="store.sprintVm().prediction?.riskScore ?? 0" icon="◈" [status]="riskStatus()" />
          <app-stat-card title="Delay Probability" [value]="store.sprintVm().prediction?.delayProbability ?? 0" icon="⏱" [unit]="'%'" [status]="delayStatus()" />
          <app-stat-card title="Blocked Tasks" [value]="store.sprintVm().report?.blockedTasks ?? 0" icon="⊘" [status]="blockedStatus()" />
          <app-stat-card title="Completion" [value]="store.sprintVm().report?.completionPercentage ?? 0" icon="✓" [unit]="'%'" [status]="completionStatus()" />
        </div>
      }

      <!-- Charts -->
      <div class="grid gap-6 grid-cols-1 lg:grid-cols-3">
        @if (store.sprintVm().loading) {
          <app-skeleton-loader type="chart" />
          <app-skeleton-loader type="chart" />
          <app-skeleton-loader type="chart" />
        } @else {
          <!-- Gauge -->
          <div class="lg:col-span-1">
            <app-gauge-chart
              [value]="store.sprintVm().prediction?.riskScore ?? 0"
              [riskLevel]="store.sprintVm().prediction?.riskLevel ?? 'low'"
              title="Sprint Health"
              [height]="240"
            />
          </div>

          <!-- Radar -->
          <div class="lg:col-span-1">
            <div class="glass-card p-4 h-full">
              <span class="overline block mb-2" style="color: var(--text-secondary);">Risk Factors</span>
              @if (store.sprintRadarIndicators().length > 0) {
                <app-radar-chart
                  [indicators]="store.sprintRadarIndicators()"
                  [values]="store.sprintRadarValues()"
                  [height]="240"
                />
              } @else {
                <div class="flex items-center justify-center h-[240px]" style="color: var(--text-muted);">
                  <span class="text-sm">No factor data available</span>
                </div>
              }
            </div>
          </div>

          <!-- Placeholder trend -->
          <div class="lg:col-span-1">
            <app-trend-chart
              [series]="sprintTrendSeries()"
              [labels]="sprintTrendLabels()"
              title="7-Day Risk Trend"
              [height]="280"
            />
          </div>
        }
      </div>
    </div>
  `,
  styles: [':host { display: block; min-height: 100%; }'],
})
export class SprintRiskPageComponent implements OnInit {
  private route = inject(ActivatedRoute);
  protected readonly store = inject(RiskStore);

  protected sprintId = '';

  protected riskStatus = () =>
    (this.store.sprintVm().prediction?.riskScore ?? 0) >= 70 ? 'critical'
    : (this.store.sprintVm().prediction?.riskScore ?? 0) >= 40 ? 'warning'
    : 'healthy';

  protected delayStatus = () =>
    (this.store.sprintVm().prediction?.delayProbability ?? 0) > 60 ? 'critical'
    : (this.store.sprintVm().prediction?.delayProbability ?? 0) > 30 ? 'warning'
    : 'healthy';

  protected blockedStatus = () =>
    (this.store.sprintVm().report?.blockedTasks ?? 0) > 3 ? 'critical'
    : (this.store.sprintVm().report?.blockedTasks ?? 0) > 0 ? 'warning'
    : 'healthy';

  protected completionStatus = () =>
    (this.store.sprintVm().report?.completionPercentage ?? 100) < 40 ? 'critical'
    : (this.store.sprintVm().report?.completionPercentage ?? 100) < 80 ? 'warning'
    : 'healthy';

  protected sprintTrendSeries = () => [
    { name: 'Risk Score', data: [45, 52, 48, 63, 58, 71, 65], color: '#E17055' },
  ];

  protected sprintTrendLabels = () => ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

  ngOnInit(): void {
    this.sprintId = this.route.snapshot.params['id'] ?? 'sprint-001';
    this.store.loadSprint(this.sprintId);
  }
}
