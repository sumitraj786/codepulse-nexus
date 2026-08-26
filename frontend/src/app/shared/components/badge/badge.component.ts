import { Component, input, computed } from '@angular/core';
import { BadgeVariant } from '@shared/charts/chart-options';

const variantStyles: Record<BadgeVariant, { bg: string; text: string }> = {
  low: { bg: 'rgba(0, 184, 148, 0.15)', text: 'var(--accent-success)' },
  medium: { bg: 'rgba(253, 203, 110, 0.15)', text: 'var(--accent-warning)' },
  high: { bg: 'rgba(225, 112, 85, 0.15)', text: 'var(--accent-danger)' },
  critical: { bg: 'rgba(225, 112, 85, 0.25)', text: 'var(--accent-danger)' },
};

@Component({
  selector: 'app-badge',
  standalone: true,
  template: `
    <span
      class="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-xs font-medium"
      [style]="{ background: styles().bg, color: styles().text }"
    >
      <span class="w-1.5 h-1.5 rounded-full" [style.background]="styles().text"></span>
      {{ label() }}
    </span>
  `,
})
export class BadgeComponent {
  readonly variant = input<BadgeVariant>('low');
  readonly label = input<string>('');

  readonly styles = computed(() => variantStyles[this.variant()] ?? variantStyles.low);
}
