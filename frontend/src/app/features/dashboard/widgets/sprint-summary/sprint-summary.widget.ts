import { Component, input } from '@angular/core';
import { StatCardComponent } from '@shared/components/stat-card/stat-card.component';

@Component({
  selector: 'widget-sprint-summary',
  standalone: true,
  imports: [StatCardComponent],
  template: `
    <div class="glass-card p-4 h-full">
      <span class="overline block mb-4" style="color: var(--text-secondary);">Active Sprint Summary</span>
      <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <app-stat-card
          title="Active Sprints"
          [value]="activeSprints()"
          icon="◈"
          [loading]="loading()"
        />
        <app-stat-card
          title="Overdue Tasks"
          [value]="overdue()"
          icon="⚠"
          [status]="overdue() > 5 ? 'critical' : overdue() > 0 ? 'warning' : 'healthy'"
          [loading]="loading()"
        />
        <app-stat-card
          title="Blocked Tasks"
          [value]="blocked()"
          icon="⊘"
          [status]="blocked() > 3 ? 'critical' : blocked() > 0 ? 'warning' : 'healthy'"
          [loading]="loading()"
        />
      </div>
    </div>
  `,
  styles: [':host { display: block; height: 100%; }'],
})
export class SprintSummaryWidget {
  readonly activeSprints = input<number>(0);
  readonly overdue = input<number>(0);
  readonly blocked = input<number>(0);
  readonly loading = input<boolean>(false);
}
