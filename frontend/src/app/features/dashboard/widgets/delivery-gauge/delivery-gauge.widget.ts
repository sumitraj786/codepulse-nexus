import { Component, input } from '@angular/core';
import { GaugeChartComponent } from '@shared/components/gauge-chart/gauge-chart.component';

@Component({
  selector: 'widget-delivery-gauge',
  standalone: true,
  imports: [GaugeChartComponent],
  template: `
    <div class="glass-card p-4 h-full">
      <span class="overline block mb-1" style="color: var(--text-secondary);">Delivery Health</span>
      <app-gauge-chart
        [value]="score()"
        [riskLevel]="level()"
        [height]="240"
        subtitle="Overall"
      />
    </div>
  `,
  styles: [':host { display: block; height: 100%; }'],
})
export class DeliveryGaugeWidget {
  readonly score = input<number>(0);
  readonly level = input<'low' | 'medium' | 'high'>('low');
}
