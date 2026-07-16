import { Component, input } from '@angular/core';
import { Recommendation } from '../../models/dashboard.models';

const priorityColors: Record<string, string> = {
  critical: 'var(--accent-danger)',
  high: 'var(--accent-warning)',
  medium: 'var(--accent-secondary)',
  low: 'var(--accent-success)',
};

@Component({
  selector: 'widget-ai-feed',
  standalone: true,
  template: `
    <div class="glass-card p-4 h-full flex flex-col">
      <div class="flex items-center justify-between mb-4">
        <span class="overline" style="color: var(--text-secondary);">AI Recommendations</span>
        @if (items().length > 0) {
          <span class="text-xs font-mono" style="color: var(--text-muted);">{{ items().length }} active</span>
        }
      </div>

      <div class="flex-1 overflow-y-auto space-y-2 min-h-0">
        @if (items().length === 0) {
          <div class="flex flex-col items-center justify-center h-full text-center py-8">
            <span class="text-3xl mb-2" style="color: var(--accent-success);">✦</span>
            <p class="text-sm" style="color: var(--text-muted);">All clear — no recommendations</p>
          </div>
        }

        @for (item of items(); track $index) {
          <div
            class="flex items-start gap-3 p-3 rounded-xl transition-all duration-200"
            style="background: var(--bg-tertiary); hover:background: var(--bg-hover);"
          >
            <!-- Priority indicator -->
            <div
              class="w-1 self-stretch rounded-full shrink-0"
              [style.background]="priorityColors[item.priority] || 'var(--text-muted)'"
            ></div>

            <!-- Content -->
            <div class="flex-1 min-w-0">
              <div class="flex items-center gap-2 mb-0.5">
                <span
                  class="text-[10px] font-medium uppercase tracking-wider px-1.5 py-0.5 rounded"
                  [style]="{
                    background: (priorityColors[item.priority] || 'var(--text-muted)') + '20',
                    color: priorityColors[item.priority] || 'var(--text-muted)',
                  }"
                >
                  {{ item.priority }}
                </span>
                <span class="text-[10px] uppercase tracking-wider" style="color: var(--text-muted);">
                  {{ item.category }}
                </span>
              </div>
              <p class="text-sm leading-snug" style="color: var(--text-primary);">{{ item.message }}</p>
            </div>
          </div>
        }
      </div>
    </div>
  `,
  styles: [`
    :host { display: block; height: 100%; }
    .overflow-y-auto::-webkit-scrollbar { width: 4px; }
  `],
})
export class AiFeedWidget {
  readonly items = input<Recommendation[]>([]);
  protected readonly priorityColors = priorityColors;
}
