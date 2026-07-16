import { Component, ElementRef, input, viewChild, afterNextRender } from '@angular/core';
import * as echarts from 'echarts';
import { buildCapacityBarOption } from '../../charts/capacity-options';

@Component({
  selector: 'widget-capacity-bar',
  standalone: true,
  template: `
    <div class="glass-card p-4 h-full">
      <span class="overline block mb-2" style="color: var(--text-secondary);">Sprint Capacity Allocation</span>
      <div #chartContainer class="w-full" [style.height.px]="280"></div>
    </div>
  `,
  styles: [':host { display: block; height: 100%; }'],
})
export class CapacityBarWidget {
  readonly data = input<{ sprint: string; allocated: number; available: number }[]>([]);
  readonly chartContainer = viewChild<ElementRef<HTMLDivElement>>('chartContainer');
  private chart: echarts.ECharts | null = null;

  constructor() {
    afterNextRender(() => this.initChart());
  }

  private initChart(): void {
    const el = this.chartContainer()?.nativeElement;
    if (!el || this.data().length === 0) return;
    this.chart?.dispose();
    this.chart = echarts.init(el);
    this.chart.setOption(buildCapacityBarOption(this.data()), { notMerge: true });
    new ResizeObserver(() => this.chart?.resize()).observe(el);
  }
}
