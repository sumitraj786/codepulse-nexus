import { Component, OnInit, inject, viewChild, ElementRef, afterNextRender } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { RecommendationsStore } from '../../store/recommendations.store';
import { StatCardComponent } from '@shared/components/stat-card/stat-card.component';
import { SkeletonLoaderComponent } from '@shared/components/skeleton-loader/skeleton-loader.component';
import { EmptyStateComponent } from '@shared/components/empty-state/empty-state.component';
import { ErrorStateComponent } from '@shared/components/error-state/error-state.component';
import * as echarts from 'echarts';
import { buildTimelineOptions, buildTimelineScatterOptions } from '../../charts/timeline-options';
import type { ECharts } from 'echarts';

@Component({
  selector: 'app-recommendations-timeline-page',
  standalone: true,
  imports: [RouterLink, CommonModule, StatCardComponent, SkeletonLoaderComponent, EmptyStateComponent, ErrorStateComponent],
  template: `
    <div class="max-w-7xl mx-auto space-y-6">
      <div class="flex items-center justify-between">
        <h1 class="text-2xl font-semibold" style="color:var(--text-primary);">Recommendation Timeline</h1>
        <a routerLink="/recommendations" class="text-sm" style="color:var(--text-muted);">&larr; Overview</a>
      </div>

      @if (store.timelineVm().error; as err) {
        <app-error-state [message]="err" (retry)="store.loadTimeline()" />
      }

      @if (store.timelineVm().loading) {
        <div class="grid grid-cols-2 lg:grid-cols-4 gap-4">@for (_ of [1,2,3,4]; track $index){<app-skeleton-loader type="card"/>}</div>
        <app-skeleton-loader type="chart"/>
      } @else if (store.timelineVm().data.length === 0) {
        <app-empty-state icon="☷" title="No timeline data" message="Recommendation history will appear here as actions are taken." />
      } @else if (store.timelineVm(); as tl) {
        <div class="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <app-stat-card title="Total" [value]="tl.data.length" icon="☰" unit="recommendations" />
          <app-stat-card title="Resolved" [value]="tl.totalResolved" icon="✓" unit="closed" status="healthy" />
          <app-stat-card title="Pending" [value]="tl.totalPending" icon="◉" unit="open" [status]="tl.totalPending > 5 ? 'warning' : 'healthy'" />
          <app-stat-card title="Resolution Rate" [value]="resolutionRate()" icon="◈" unit="%" status="healthy" />
        </div>

        <div class="glass-panel rounded-xl p-4">
          <h3 class="text-sm font-medium mb-3" style="color:var(--text-secondary);">Weekly Activity (Created vs Resolved)</h3>
          <div #timelineBarChart class="w-full" [style.height.px]="280"></div>
        </div>

        <div class="glass-panel rounded-xl p-4">
          <h3 class="text-sm font-medium mb-3" style="color:var(--text-secondary);">Event Scatter — Priority Over Time</h3>
          <div #timelineScatterChart class="w-full" [style.height.px]="260"></div>
        </div>

        <div class="text-sm leading-relaxed px-5 py-4 rounded-xl"
          style="background:rgba(116,185,255,0.06);color:var(--text-secondary);border-left:3px solid #74B9FF;">
          <strong>Trend Analysis:</strong>
          @if (tl.weekBuckets.length >= 2) {
            @let last = tl.weekBuckets[tl.weekBuckets.length - 1];
            @let prev = tl.weekBuckets[tl.weekBuckets.length - 2];
            @if (last.created > prev.created) {
              Recommendation creation is trending up — increased vigilance may be needed.
            } @else if (last.resolved > prev.created) {
              Resolution velocity is keeping pace with new recommendations.
            } @else {
              Recommendation activity is stable with consistent resolution patterns.
            }
          }
          {{ tl.totalResolved }} of {{ tl.data.length }} recommendations have been resolved ({{ resolutionRate() }}%).
        </div>
      }
    </div>
  `,
  styles: [':host{display:block;min-height:100%;padding-bottom:2rem;}'],
})
export class RecommendationsTimelinePageComponent implements OnInit {
  protected readonly store = inject(RecommendationsStore);

  protected resolutionRate = () => {
    const tl = this.store.timelineVm();
    return tl.data.length ? Math.round((tl.totalResolved / tl.data.length) * 100).toString() : '0';
  };

  readonly barChartRef = viewChild<ElementRef<HTMLDivElement>>('timelineBarChart');
  readonly scatterChartRef = viewChild<ElementRef<HTMLDivElement>>('timelineScatterChart');

  private barChart: ECharts | null = null;
  private scatterChart: ECharts | null = null;

  constructor() {
    afterNextRender(() => {
      const barEl = this.barChartRef()?.nativeElement;
      if (barEl) {
        this.barChart = echarts.init(barEl, undefined, { renderer: 'canvas' });
        const buckets = this.store.timelineVm().weekBuckets;
        if (buckets.length) this.barChart.setOption(buildTimelineOptions(buckets));
        new ResizeObserver(() => this.barChart?.resize()).observe(barEl);
      }

      const scEl = this.scatterChartRef()?.nativeElement;
      if (scEl) {
        this.scatterChart = echarts.init(scEl, undefined, { renderer: 'canvas' });
        const items = this.store.timelineVm().data.map((r) => ({
          date: r.createdAt,
          priority: r.priority,
          title: r.title,
        }));
        if (items.length) this.scatterChart.setOption(buildTimelineScatterOptions(items));
        new ResizeObserver(() => this.scatterChart?.resize()).observe(scEl);
      }
    });
  }

  ngOnInit(): void {
    this.store.loadTimeline();
  }
}
