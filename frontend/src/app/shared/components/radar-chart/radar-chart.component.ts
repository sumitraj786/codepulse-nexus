import { Component, ElementRef, input, viewChild, afterNextRender } from '@angular/core';
import * as echarts from 'echarts';
import { buildRadarOption } from '@shared/charts/radar-options';
import { RadarIndicator } from '@shared/charts/chart-options';
import { SkeletonLoaderComponent } from '@shared/components/skeleton-loader/skeleton-loader.component';

@Component({
  selector: 'app-radar-chart',
  standalone: true,
  imports: [SkeletonLoaderComponent],
  template: `
    <div class="radar-card glass-card p-4 h-full">
      @if (loading()) {
        <app-skeleton-loader type="chart" />
      } @else {
        <div class="flex items-center justify-between mb-2">
          <span class="text-xs font-medium overline" style="color: var(--text-secondary);">{{ title() }}</span>
        </div>
        <div #chartContainer class="w-full" [style.height.px]="height()"></div>
      }
    </div>
  `,
  styles: [`
    :host { display: block; }
  `],
})
export class RadarChartComponent {
  readonly indicators = input<RadarIndicator[]>([]);
  readonly values = input<number[]>([]);
  readonly title = input<string>('');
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
      buildRadarOption({ indicators: this.indicators(), values: this.values() }),
      { notMerge: true },
    );
  }
}
