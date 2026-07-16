import { Component, OnInit, inject, viewChild, ElementRef, afterNextRender } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { RecommendationsStore } from '../../store/recommendations.store';
import { StatCardComponent } from '@shared/components/stat-card/stat-card.component';
import { TrendChartComponent } from '@shared/components/trend-chart/trend-chart.component';
import { GaugeChartComponent } from '@shared/components/gauge-chart/gauge-chart.component';
import { SkeletonLoaderComponent } from '@shared/components/skeleton-loader/skeleton-loader.component';
import { ErrorStateComponent } from '@shared/components/error-state/error-state.component';
import * as echarts from 'echarts';
import { buildPriorityDonutOptions } from '../../charts/priority-options';
import type { ECharts } from 'echarts';

@Component({
  selector: 'app-recommendations-overview-page',
  standalone: true,
  imports: [RouterLink, CommonModule, StatCardComponent, TrendChartComponent, GaugeChartComponent, SkeletonLoaderComponent, ErrorStateComponent],
  template: `
    <div class="max-w-7xl mx-auto space-y-6">
      <div class="flex items-center justify-between">
        <h1 class="text-2xl font-semibold" style="color:var(--text-primary);">Recommendations Overview</h1>
        <div class="flex gap-3">
          <a routerLink="feed" class="px-4 py-2 rounded-lg text-sm font-medium transition-opacity hover:opacity-80"
             style="background:rgba(255,255,255,0.06);color:var(--text-primary);">Feed</a>
          <a routerLink="timeline" class="px-4 py-2 rounded-lg text-sm font-medium transition-opacity hover:opacity-80"
             style="background:rgba(255,255,255,0.06);color:var(--text-primary);">Timeline</a>
        </div>
      </div>

      @if (store.overviewVm().error; as err) {
        <app-error-state [message]="err" (retry)="store.loadOverview()" />
      }

      @if (store.overviewVm().loading) {
        <div class="grid grid-cols-2 lg:grid-cols-4 gap-4">@for (_ of [1,2,3,4]; track $index){<app-skeleton-loader type="card"/>}</div>
        <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">@for (_ of [1,2]; track $index){<app-skeleton-loader type="chart"/>}</div>
        <app-skeleton-loader type="card"/>
      } @else if (store.overviewVm().data; as ov) {
        <div class="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <app-stat-card title="Critical" [value]="ov.criticalCount" icon="▲" status="critical"
            [unit]="ov.total > 0 ? (ov.criticalCount / ov.total * 100 | number:'1.0-0') + '% of total' : ''" />
          <app-stat-card title="High" [value]="ov.highCount" icon="●" status="warning"
            [unit]="ov.total > 0 ? (ov.highCount / ov.total * 100 | number:'1.0-0') + '% of total' : ''" />
          <app-stat-card title="Medium" [value]="ov.mediumCount" icon="◆" status="healthy"
            [unit]="ov.total > 0 ? (ov.mediumCount / ov.total * 100 | number:'1.0-0') + '% of total' : ''" />
          <app-stat-card title="Low" [value]="ov.lowCount" icon="◇" status="healthy"
            [unit]="ov.total > 0 ? (ov.lowCount / ov.total * 100 | number:'1.0-0') + '% of total' : ''" />
        </div>

        <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div class="glass-panel rounded-xl p-4">
            <h3 class="text-sm font-medium mb-3" style="color:var(--text-secondary);">Priority Distribution</h3>
            <div #priorityChart class="w-full" [style.height.px]="280"></div>
          </div>
          <div class="glass-panel rounded-xl p-4">
            <h3 class="text-sm font-medium mb-3" style="color:var(--text-secondary);">Resolution Trend (12 weeks)</h3>
            <app-trend-chart
              [series]="trendSeries()"
              [labels]="trendLabels()"
              [height]="280"
            />
          </div>
        </div>

        <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div class="glass-panel rounded-xl p-4">
            <h3 class="text-sm font-medium mb-3" style="color:var(--text-secondary);">Resolution Rate</h3>
            <app-gauge-chart [value]="ov.resolutionRate" [height]="200" />
          </div>
          <div class="glass-panel rounded-xl p-4 lg:col-span-2">
            <h3 class="text-sm font-medium mb-3" style="color:var(--text-secondary);">AI Key Insights</h3>
            <ul class="space-y-3">
              @for (insight of store.aiInsights(); track $index) {
                <li class="flex items-start gap-3 text-sm px-4 py-3 rounded-lg" style="background:rgba(116,185,255,0.08);color:var(--text-secondary);">
                  <span style="color:#74B9FF;">◆</span>
                  <span>{{ insight }}</span>
                </li>
              }
            </ul>
          </div>
        </div>
      }
    </div>
  `,
  styles: [':host{display:block;min-height:100%;padding-bottom:2rem;}'],
})
export class RecommendationsOverviewPageComponent implements OnInit {
  protected readonly store = inject(RecommendationsStore);
  readonly priorityChartRef = viewChild<ElementRef<HTMLDivElement>>('priorityChart');

  private chart: ECharts | null = null;

  protected trendSeries = () => {
    const trend = this.store.overviewVm().data?.trend ?? [];
    return [
      { name: 'Created', data: trend.map((t) => t.count), color: '#74B9FF' },
      { name: 'Resolved', data: trend.map((t) => t.resolved), color: '#00B894' },
    ];
  };

  protected trendLabels = () => this.store.overviewVm().data?.trend?.map((_, i) => `W${i + 1}`) ?? [];

  constructor() {
    afterNextRender(() => {
      const el = this.priorityChartRef()?.nativeElement;
      if (!el) return;
      this.chart = echarts.init(el, undefined, { renderer: 'canvas' });
      const ov = this.store.overviewVm().data;
      if (ov) {
        this.chart.setOption(buildPriorityDonutOptions(ov.priorityDistribution));
      }
      const ro = new ResizeObserver(() => this.chart?.resize());
      ro.observe(el);
    });
  }

  ngOnInit(): void {
    this.store.loadOverview();
  }
}
