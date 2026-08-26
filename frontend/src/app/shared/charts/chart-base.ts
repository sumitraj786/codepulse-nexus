import { ElementRef, OnDestroy, AfterViewInit, Directive, input } from '@angular/core';
import * as echarts from 'echarts';

@Directive()
export abstract class ChartBase implements AfterViewInit, OnDestroy {
  readonly height = input<number>(280);
  readonly className = input<string>('');

  protected chartInstance: echarts.ECharts | null = null;
  protected container!: HTMLElement;
  private resizeObserver: ResizeObserver | null = null;

  abstract buildOptions(): echarts.EChartsOption;

  protected init(container: HTMLElement): void {
    this.container = container;
  }

  ngAfterViewInit(): void {
    this.createChart();
  }

  ngOnDestroy(): void {
    this.resizeObserver?.disconnect();
    this.chartInstance?.dispose();
    this.chartInstance = null;
  }

  protected createChart(): void {
    if (!this.container) return;

    this.chartInstance?.dispose();
    this.chartInstance = echarts.init(this.container, undefined, { renderer: 'canvas' });
    this.chartInstance.setOption(this.buildOptions());

    this.resizeObserver = new ResizeObserver(() => {
      this.chartInstance?.resize();
    });
    this.resizeObserver.observe(this.container);
  }

  protected updateChart(): void {
    if (this.chartInstance) {
      this.chartInstance.setOption(this.buildOptions(), { notMerge: true });
    }
  }

  protected getChart(): echarts.ECharts | null {
    return this.chartInstance;
  }
}
