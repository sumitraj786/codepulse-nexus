import { Component, ElementRef, input, viewChild, afterNextRender } from '@angular/core';
import * as echarts from 'echarts';
import { buildGraphOption } from '../../charts/graph-options';
import { RiskGraphNode, RiskGraphLink } from '../../models/risk.models';
import { SkeletonLoaderComponent } from '@shared/components/skeleton-loader/skeleton-loader.component';

@Component({
  selector: 'widget-risk-dependency-graph',
  standalone: true,
  imports: [SkeletonLoaderComponent],
  template: `
    <div class="glass-card p-4 h-full">
      <div class="flex items-center justify-between mb-2">
        <span class="overline" style="color: var(--text-secondary);">Risk Dependency Network</span>
        <div class="flex items-center gap-3 text-[10px]" style="color: var(--text-muted);">
          <span class="flex items-center gap-1"><span class="w-2 h-2 rounded-full" style="background:#00B894"></span>Low</span>
          <span class="flex items-center gap-1"><span class="w-2 h-2 rounded-full" style="background:#FDCB6E"></span>Medium</span>
          <span class="flex items-center gap-1"><span class="w-2 h-2 rounded-full" style="background:#E17055"></span>High</span>
        </div>
      </div>
      @if (loading()) {
        <app-skeleton-loader type="chart" />
      } @else if (nodes().length === 0) {
        <div class="flex items-center justify-center h-[400px]" style="color: var(--text-muted);">
          <span>No dependency data available</span>
        </div>
      } @else {
        <div #chartContainer class="w-full" [style.height.px]="450"></div>
      }
    </div>
  `,
  styles: [':host { display: block; height: 100%; }'],
})
export class RiskDependencyGraphWidget {
  readonly nodes = input<RiskGraphNode[]>([]);
  readonly links = input<RiskGraphLink[]>([]);
  readonly loading = input<boolean>(false);
  readonly chartContainer = viewChild<ElementRef<HTMLDivElement>>('chartContainer');

  private chart: echarts.ECharts | null = null;

  constructor() {
    afterNextRender(() => this.initChart());
  }

  private initChart(): void {
    const el = this.chartContainer()?.nativeElement;
    if (!el || this.nodes().length === 0) return;
    this.chart?.dispose();
    this.chart = echarts.init(el);
    this.chart.setOption(buildGraphOption(this.nodes(), this.links()), { notMerge: true });
    new ResizeObserver(() => this.chart?.resize()).observe(el);
  }
}
