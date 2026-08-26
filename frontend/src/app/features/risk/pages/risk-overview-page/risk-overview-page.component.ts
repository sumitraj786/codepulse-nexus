import { Component, OnInit, inject } from '@angular/core';
import { RiskStore } from '../../store/risk.store';
import { RiskStatsWidget } from '../../widgets/risk-stats/risk-stats.widget';
import { RiskPieChartWidget } from '../../widgets/risk-pie-chart/risk-pie-chart.widget';
import { TrendChartComponent } from '@shared/components/trend-chart/trend-chart.component';
import { SkeletonLoaderComponent } from '@shared/components/skeleton-loader/skeleton-loader.component';
import { SeriesConfig } from '@shared/charts/chart-options';

@Component({
  selector: 'app-risk-overview-page',
  standalone: true,
  imports: [RiskStatsWidget, RiskPieChartWidget, TrendChartComponent, SkeletonLoaderComponent],
  template: `
    <div class="max-w-7xl mx-auto space-y-6">
      <div class="flex items-center justify-between">
        <div>
          <h1 class="text-2xl font-semibold" style="color: var(--text-primary);">Delivery Risk Center</h1>
          <p class="text-sm mt-1" style="color: var(--text-muted);">Real-time risk intelligence across all projects</p>
        </div>
        <button (click)="store.loadOverview()" class="px-4 py-2 rounded-lg text-sm font-medium" style="background: var(--accent-primary); color: white;">Refresh</button>
      </div>

      @if (store.overviewVm().error; as err) {
        <div class="flex items-center gap-3 px-4 py-3 rounded-xl text-sm" style="background: rgba(225,112,85,0.15); color: var(--accent-danger);">
          <span>⚠</span><span class="flex-1">{{ err }}</span>
          <button (click)="store.loadOverview()" class="underline">Retry</button>
        </div>
      }

      @if (store.overviewVm().loading) {
        <div class="grid grid-cols-2 lg:grid-cols-4 gap-4">
          @for (_ of [1,2,3,4]; track $index) { <app-skeleton-loader type="card" /> }
        </div>
      } @else {
        <widget-risk-stats
          [total]="store.overviewVm().totalRisks"
          [high]="store.overviewVm().highCount"
          [medium]="store.overviewVm().mediumCount"
          [low]="store.overviewVm().lowCount"
        />
      }

      <div class="grid gap-6 grid-cols-1 lg:grid-cols-2">
        @if (store.overviewVm().loading) {
          <app-skeleton-loader type="chart" />
          <app-skeleton-loader type="chart" />
        } @else {
          <widget-risk-pie-chart [data]="store.pieData()" />
          <app-trend-chart
            [series]="trendSeries()"
            [labels]="trendLabels()"
            title="Risk Trend — Last 10 Weeks"
            [height]="280"
          />
        }
      </div>
    </div>
  `,
  styles: [':host { display: block; min-height: 100%; }'],
})
export class RiskOverviewPageComponent implements OnInit {
  protected readonly store = inject(RiskStore);

  protected trendSeries = (): SeriesConfig[] =>
    this.store.overviewVm().trend.length > 0
      ? [{ name: 'Risk Score', data: this.store.overviewVm().trend.map((t) => t.riskScore), color: '#6C5CE7' }]
      : [];

  protected trendLabels = (): string[] =>
    this.store.overviewVm().trend.map((t) => t.week);

  ngOnInit(): void {
    this.store.loadOverview();
  }
}
