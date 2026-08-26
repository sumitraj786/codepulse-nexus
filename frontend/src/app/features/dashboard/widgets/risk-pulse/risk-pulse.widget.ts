import { Component, input } from '@angular/core';

@Component({
  selector: 'widget-risk-pulse',
  standalone: true,
  template: `
    <div class="glass-card p-4 h-full">
      <span class="overline block mb-4" style="color: var(--text-secondary);">AI Risk Pulse</span>

      <div class="space-y-3">
        <!-- Low -->
        <div>
          <div class="flex justify-between text-xs mb-1">
            <span style="color: var(--accent-success);">Low Risk</span>
            <span class="font-mono" style="color: var(--text-secondary);">{{ low() }}%</span>
          </div>
          <div class="h-2 rounded-full overflow-hidden" style="background: var(--bg-tertiary);">
            <div class="h-full rounded-full transition-all duration-500" [style]="{ width: low() + '%', background: 'var(--accent-success)' }"></div>
          </div>
        </div>

        <!-- Medium -->
        <div>
          <div class="flex justify-between text-xs mb-1">
            <span style="color: var(--accent-warning);">Medium Risk</span>
            <span class="font-mono" style="color: var(--text-secondary);">{{ medium() }}%</span>
          </div>
          <div class="h-2 rounded-full overflow-hidden" style="background: var(--bg-tertiary);">
            <div class="h-full rounded-full transition-all duration-500" [style]="{ width: medium() + '%', background: 'var(--accent-warning)' }"></div>
          </div>
        </div>

        <!-- High -->
        <div>
          <div class="flex justify-between text-xs mb-1">
            <span style="color: var(--accent-danger);">High Risk</span>
            <span class="font-mono" style="color: var(--text-secondary);">{{ high() }}%</span>
          </div>
          <div class="h-2 rounded-full overflow-hidden" style="background: var(--bg-tertiary);">
            <div class="h-full rounded-full transition-all duration-500" [style]="{ width: high() + '%', background: 'var(--accent-danger)' }"></div>
          </div>
        </div>
      </div>

      <!-- Segmented bar -->
      <div class="mt-4 h-3 rounded-full flex overflow-hidden" style="background: var(--bg-tertiary);">
        @if (low() > 0) {
          <div class="h-full transition-all duration-500" [style]="{ width: low() + '%', background: 'var(--accent-success)' }"></div>
        }
        @if (medium() > 0) {
          <div class="h-full transition-all duration-500" [style]="{ width: medium() + '%', background: 'var(--accent-warning)' }"></div>
        }
        @if (high() > 0) {
          <div class="h-full transition-all duration-500" [style]="{ width: high() + '%', background: 'var(--accent-danger)' }"></div>
        }
      </div>
    </div>
  `,
  styles: [':host { display: block; height: 100%; }'],
})
export class RiskPulseWidget {
  readonly low = input<number>(0);
  readonly medium = input<number>(0);
  readonly high = input<number>(0);
}
