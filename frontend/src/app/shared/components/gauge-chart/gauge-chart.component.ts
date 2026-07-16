import { Component, ElementRef, input, viewChild, afterNextRender } from '@angular/core';
import * as echarts from 'echarts';
import { buildGaugeOption } from '@shared/charts/gauge-options';
import { SkeletonLoaderComponent } from '@shared/components/skeleton-loader/skeleton-loader.component';

@Component({
  selector: 'app-gauge-chart',
  standalone: true,
  imports: [SkeletonLoaderComponent],
  template: `
    <div class="gauge-card glass-card p-4 h-full">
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
export class GaugeChartComponent {
  readonly value = input<number>(0);
  readonly min = input<number>(0);
  readonly max = input<number>(100);
  readonly riskLevel = input<'low' | 'medium' | 'high'>();
  readonly title = input<string>('');
  readonly subtitle = input<string>('');
  readonly height = input<number>(220);
  readonly loading = input<boolean>(false);

  readonly chartContainer = viewChild<ElementRef<HTMLDivElement>>('chartContainer');

  private chart: echarts.ECharts | null = null;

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

    const observer = new ResizeObserver(() => this.chart?.resize());
    observer.observe(el);
  }

  private setOption(): void {
    if (!this.chart) return;
    this.chart.setOption(
      buildGaugeOption(this.value(), {
        min: this.min(),
        max: this.max(),
        riskLevel: this.riskLevel(),
      }),
      { notMerge: true },
    );
  }
}
