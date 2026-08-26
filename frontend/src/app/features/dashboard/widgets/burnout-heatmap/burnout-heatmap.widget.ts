import { Component, input } from '@angular/core';
import { HeatmapChartComponent } from '@shared/components/heatmap-chart/heatmap-chart.component';

@Component({
  selector: 'widget-burnout-heatmap',
  standalone: true,
  imports: [HeatmapChartComponent],
  template: `
    <div class="glass-card p-4 h-full">
      <app-heatmap-chart
        [matrixData]="matrix()"
        [xLabels]="xLabels()"
        [yLabels]="yLabels()"
        title="Team Burnout Heatmap"
        [loading]="loading()"
        [height]="300"
      />
    </div>
  `,
  styles: [':host { display: block; height: 100%; }'],
})
export class BurnoutHeatmapWidget {
  readonly matrix = input<number[][]>([]);
  readonly xLabels = input<string[]>([]);
  readonly yLabels = input<string[]>([]);
  readonly loading = input<boolean>(false);
}
