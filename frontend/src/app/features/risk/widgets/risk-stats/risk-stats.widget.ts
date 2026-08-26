import { Component, input } from '@angular/core';
import { StatCardComponent } from '@shared/components/stat-card/stat-card.component';

@Component({
  selector: 'widget-risk-stats',
  standalone: true,
  imports: [StatCardComponent],
  template: `
    <div class="grid grid-cols-2 lg:grid-cols-4 gap-4">
      <app-stat-card
        title="Total Risks"
        [value]="total()"
        icon="◈"
        [loading]="loading()"
      />
      <app-stat-card
        title="High Risk"
        [value]="high()"
        icon="▲"
        [status]="high() > 0 ? 'critical' : 'healthy'"
        [loading]="loading()"
      />
      <app-stat-card
        title="Medium Risk"
        [value]="medium()"
        icon="■"
        [status]="medium() > 0 ? 'warning' : 'healthy'"
        [loading]="loading()"
      />
      <app-stat-card
        title="Low Risk"
        [value]="low()"
        icon="●"
        [status]="'healthy'"
        [loading]="loading()"
      />
    </div>
  `,
})
export class RiskStatsWidget {
  readonly total = input<number>(0);
  readonly high = input<number>(0);
  readonly medium = input<number>(0);
  readonly low = input<number>(0);
  readonly loading = input<boolean>(false);
}
