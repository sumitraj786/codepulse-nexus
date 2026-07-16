import { Component, ElementRef, input, viewChild, afterNextRender } from '@angular/core';
import * as echarts from 'echarts';
import { BurnoutHeatmapRow } from '../../models/teams.models';
import { buildHeatmapOption } from '@shared/charts/heatmap-options';

@Component({
  selector: 'widget-burnout-heatmap',
  standalone: true,
  template: `
    <div class="glass-card p-4 h-full">
      <span class="overline block mb-2" style="color: var(--text-secondary);">Burnout Heatmap (8-Week)</span>
      <div #chartContainer class="w-full" [style.height.px]="320"></div>
    </div>
  `,
  styles: [':host { display: block; height: 100%; }'],
})
export class BurnoutHeatmapWidget {
  readonly matrix = input<BurnoutHeatmapRow[]>([]);
  readonly weekLabels = input<string[]>([]);
  readonly chartContainer = viewChild<ElementRef<HTMLDivElement>>('chartContainer');
  private chart: echarts.ECharts | null = null;

  constructor() {
    afterNextRender(() => this.initChart());
  }

  private initChart(): void {
    const el = this.chartContainer()?.nativeElement;
    if (!el || this.matrix().length === 0) return;
    this.chart?.dispose();
    this.chart = echarts.init(el);
    const data = this.matrix().map((r) => r.scores);
    this.chart.setOption(
      buildHeatmapOption({ matrixData: data, xLabels: this.weekLabels(), yLabels: this.matrix().map((r) => r.memberName) }),
      { notMerge: true },
    );
    new ResizeObserver(() => this.chart?.resize()).observe(el);
  }
}
