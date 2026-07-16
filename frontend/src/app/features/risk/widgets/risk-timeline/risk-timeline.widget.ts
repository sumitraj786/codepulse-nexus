import { Component, ElementRef, input, viewChild, afterNextRender } from '@angular/core';
import * as echarts from 'echarts';
import { buildTimelineOption, TimelineEvent } from '../../charts/timeline-options';
import { SkeletonLoaderComponent } from '@shared/components/skeleton-loader/skeleton-loader.component';

@Component({
  selector: 'widget-risk-timeline',
  standalone: true,
  imports: [SkeletonLoaderComponent],
  template: `
    <div class="glass-card p-4 h-full">
      @if (loading()) {
        <app-skeleton-loader type="chart" />
      } @else {
        <span class="overline block mb-2" style="color: var(--text-secondary);">Risk Timeline</span>
        <div #chartContainer class="w-full" [style.height.px]="height()"></div>
      }
    </div>
  `,
  styles: [':host { display: block; height: 100%; }'],
})
export class RiskTimelineWidget {
  readonly events = input<TimelineEvent[]>([]);
  readonly height = input<number>(300);
  readonly loading = input<boolean>(false);
  readonly chartContainer = viewChild<ElementRef<HTMLDivElement>>('chartContainer');

  private chart: echarts.ECharts | null = null;

  constructor() {
    afterNextRender(() => this.initChart());
  }

  private initChart(): void {
    const el = this.chartContainer()?.nativeElement;
    if (!el) return;
    this.chart?.dispose();
    this.chart = echarts.init(el);
    this.chart.setOption(buildTimelineOption(this.events()), { notMerge: true });
    new ResizeObserver(() => this.chart?.resize()).observe(el);
  }
}
