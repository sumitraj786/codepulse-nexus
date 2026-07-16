import { Component, ElementRef, input, viewChild, afterNextRender } from '@angular/core';
import * as echarts from 'echarts';
import { buildWorkloadRadarOption } from '../../charts/workload-radar-options';

@Component({
  selector: 'widget-team-radar',
  standalone: true,
  template: `
    <div class="glass-card p-4 h-full">
      <span class="overline block mb-2" style="color: var(--text-secondary);">Workload Distribution</span>
      <div #chartContainer class="w-full" [style.height.px]="260"></div>
    </div>
  `,
  styles: [':host { display: block; height: 100%; }'],
})
export class TeamRadarWidget {
  readonly data = input<{ name: string; value: number }[]>([]);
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
    this.chart.setOption(buildWorkloadRadarOption(this.data()), { notMerge: true });
    new ResizeObserver(() => this.chart?.resize()).observe(el);
  }
}
