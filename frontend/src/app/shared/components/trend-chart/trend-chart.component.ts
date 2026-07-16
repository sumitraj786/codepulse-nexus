import { Component, ElementRef, input, viewChild, afterNextRender, computed } from '@angular/core';
import * as echarts from 'echarts';
import { buildTrendOption } from '@shared/charts/trend-options';
import { SeriesConfig } from '@shared/charts/chart-options';
import { SkeletonLoaderComponent } from '@shared/components/skeleton-loader/skeleton-loader.component';

@Component({
  selector: 'app-trend-chart',
  standalone: true,
  imports: [SkeletonLoaderComponent],
  template: `
    <div class="trend-card glass-card p-4 h-full">
      @if (loading()) {
        <app-skeleton-loader type="chart" />
      } @else {
        <div class="flex items-center justify-between mb-2">
          <span class="text-xs font-medium overline" style="color: var(--text-secondary);">{{ title() }}</span>
          @if (subtitle()) {
            <span class="text-xs" style="color: var(--text-muted);">{{ subtitle() }}</span>
          }
        </div>
        <div #chartContainer class="w-full" [style.height.px]="height()"></div>
      }
    </div>
  `,
  styles: [`
    :host { display: block; }
  `],
})
export class TrendChartComponent {
  readonly series = input<SeriesConfig[]>([]);
  readonly labels = input<string[]>([]);
  readonly title = input<string>('');
  readonly subtitle = input<string>('');
  readonly height = input<number>(280);
  readonly loading = input<boolean>(false);

  readonly chartContainer = viewChild<ElementRef<HTMLDivElement>>('chartContainer');

  private chart: echarts.ECharts | null = null;
  private observer: ResizeObserver | null = null;

  constructor() {
    afterNextRender(() => {
      this.initChart();
    });
  }

  private initChart(): void {
    const el = this.chartContainer()?.nativeElement;
    if (!el) return;

    this.chart?.dispose();
    this.chart = echarts.init(el, undefined, { renderer: 'canvas' });
    this.setOption();

    this.observer = new ResizeObserver(() => this.chart?.resize());
    this.observer.observe(el);
  }

  private setOption(): void {
    if (!this.chart) return;
    this.chart.setOption(
      buildTrendOption({ series: this.series(), labels: this.labels() }),
      { notMerge: true },
    );
  }
}
