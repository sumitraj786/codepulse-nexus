import { Component, ElementRef, input, viewChild, afterNextRender } from '@angular/core';
import * as echarts from 'echarts';
import { buildVelocityOption } from '../../charts/velocity-options';
import { VelocityData } from '../../models/teams.models';

@Component({
  selector: 'widget-velocity-trend',
  standalone: true,
  template: `
    <div class="glass-card p-4 h-full">
      <span class="overline block mb-2" style="color: var(--text-secondary);">Sprint Velocity</span>
      <div #chartContainer class="w-full" [style.height.px]="300"></div>
    </div>
  `,
  styles: [':host { display: block; height: 100%; }'],
})
export class VelocityTrendWidget {
  readonly data = input<VelocityData[]>([]);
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
    this.chart.setOption(buildVelocityOption(this.data()), { notMerge: true });
    new ResizeObserver(() => this.chart?.resize()).observe(el);
  }
}
