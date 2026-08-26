import { Component, input, computed } from '@angular/core';
import { TrendChartComponent } from '@shared/components/trend-chart/trend-chart.component';
import { RiskTrendPoint } from '../../models/dashboard.models';

@Component({
  selector: 'widget-health-trend',
  standalone: true,
  imports: [TrendChartComponent],
  template: `
    <div class="glass-card p-4 h-full">
      <app-trend-chart
        [series]="chartSeries()"
        [labels]="chartLabels()"
        title="Sprint Health Trend"
        [loading]="loading()"
        [height]="280"
      />
    </div>
  `,
  styles: [':host { display: block; height: 100%; }'],
})
export class HealthTrendWidget {
  readonly data = input<RiskTrendPoint[]>([]);
  readonly loading = input<boolean>(false);

  readonly chartLabels = computed(() => this.data().map((d) => d.week));
  readonly chartSeries = computed(() => [
    {
      name: 'Risk Score',
      data: this.data().map((d) => d.riskScore),
      color: '#6C5CE7',
    },
  ]);
}
