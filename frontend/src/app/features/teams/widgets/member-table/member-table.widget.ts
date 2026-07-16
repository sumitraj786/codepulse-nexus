import { Component, ElementRef, input, viewChild, afterNextRender } from '@angular/core';
import { MemberDetail } from '../../models/teams.models';

@Component({
  selector: 'widget-member-table',
  standalone: true,
  template: `
    <div class="glass-card p-4 h-full overflow-hidden flex flex-col">
      <span class="overline block mb-3" style="color: var(--text-secondary);">Team Members</span>
      <div class="flex-1 overflow-y-auto -mx-4 px-4">
        <table class="w-full text-sm">
          <thead class="sticky top-0" style="background: var(--bg-secondary);">
            <tr class="text-xs uppercase tracking-wider" style="color: var(--text-muted);">
              <th class="text-left py-2 pr-2">Name</th>
              <th class="text-left py-2 px-2">Role</th>
              <th class="text-center py-2 px-2">Workload</th>
              <th class="text-center py-2 px-2">Active</th>
              <th class="text-center py-2 px-2">Overdue</th>
              <th class="text-right py-2 pl-2">Risk</th>
            </tr>
          </thead>
          <tbody>
            @for (m of members(); track m.id) {
              <tr class="border-t transition-colors" style="border-color: var(--border-subtle); hover:background: var(--bg-hover);">
                <td class="py-2.5 pr-2 font-medium" style="color: var(--text-primary);">{{ m.name }}</td>
                <td class="py-2.5 px-2" style="color: var(--text-secondary);">{{ m.role }}</td>
                <td class="py-2.5 px-2 text-center">
                  <div class="flex items-center justify-center gap-2">
                    <div class="w-16 h-1.5 rounded-full overflow-hidden" style="background: var(--bg-tertiary);">
                      <div class="h-full rounded-full transition-all" [style]="{ width: m.workloadPercentage + '%', background: workloadColor(m.workloadPercentage) }"></div>
                    </div>
                    <span class="text-xs font-mono" style="color: var(--text-muted);">{{ m.workloadPercentage }}%</span>
                  </div>
                </td>
                <td class="py-2.5 px-2 text-center font-mono text-xs" style="color: var(--text-secondary);">{{ m.activeTasks }}</td>
                <td class="py-2.5 px-2 text-center font-mono text-xs" [style]="{ color: m.overdueTasks > 0 ? 'var(--accent-danger)' : 'var(--text-muted)' }">{{ m.overdueTasks }}</td>
                <td class="py-2.5 pl-2 text-right">
                  <span class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-medium" [style]="{ background: badgeStyle(m.burnoutLevel).bg, color: badgeStyle(m.burnoutLevel).text }">
                    <span class="w-1.5 h-1.5 rounded-full" [style.background]="badgeStyle(m.burnoutLevel).text"></span>
                    {{ m.burnoutLevel }}
                  </span>
                </td>
              </tr>
            }
          </tbody>
        </table>
      </div>
    </div>
  `,
  styles: [`
    :host { display: block; height: 100%; }
    .overflow-y-auto::-webkit-scrollbar { width: 4px; }
  `],
})
export class MemberTableWidget {
  readonly members = input<MemberDetail[]>([]);

  protected workloadColor(pct: number): string {
    return pct > 80 ? 'var(--accent-danger)' : pct > 60 ? 'var(--accent-warning)' : 'var(--accent-success)';
  }

  protected badgeStyle(level: string): { bg: string; text: string } {
    switch (level) {
      case 'high': return { bg: 'rgba(225,112,85,0.15)', text: 'var(--accent-danger)' };
      case 'medium': return { bg: 'rgba(253,203,110,0.15)', text: 'var(--accent-warning)' };
      default: return { bg: 'rgba(0,184,148,0.15)', text: 'var(--accent-success)' };
    }
  }
}
