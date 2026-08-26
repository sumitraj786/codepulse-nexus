import { Component, input, AfterViewInit, ElementRef, viewChild } from '@angular/core';
import { SkeletonLoaderComponent } from '@shared/components/skeleton-loader/skeleton-loader.component';

@Component({
  selector: 'app-stat-card',
  standalone: true,
  imports: [SkeletonLoaderComponent],
  template: `
    <div
      class="stat-card glass-card p-4 h-full flex flex-col justify-between transition-all duration-200"
      style="hover:box-shadow: var(--shadow-card), 0 0 0 1px var(--border-glass);"
    >
      @if (loading()) {
        <app-skeleton-loader type="card" />
      } @else if (error()) {
        <div class="flex items-center justify-center h-full" style="color: var(--text-muted);">
          <span class="text-xs">Failed to load</span>
        </div>
      } @else {
        <!-- Header -->
        <div class="flex items-center justify-between">
          <span class="text-xs font-medium overline" style="color: var(--text-secondary);">{{ title() }}</span>
          @if (icon()) {
            <span class="text-lg" style="color: var(--text-muted);">{{ icon() }}</span>
          }
        </div>

        <!-- Value -->
        <div class="mt-2 flex items-baseline gap-2">
          <span
            #valueEl
            class="text-3xl font-bold font-mono transition-all duration-500"
            [style]="{ color: statusColor }"
          >
            {{ displayValue }}
          </span>
          @if (unit()) {
            <span class="text-sm" style="color: var(--text-muted);">{{ unit() }}</span>
          }
        </div>

        <!-- Footer -->
        <div class="mt-3 flex items-center gap-2">
          @if (trend(); as t) {
            <span class="text-sm font-medium" [style]="{ color: trendColor }">
              {{ t === 'up' ? '↑' : t === 'down' ? '↓' : '→' }}
            </span>
          }
          @if (subtitle()) {
            <span class="text-xs" style="color: var(--text-muted);">{{ subtitle() }}</span>
          }
        </div>
      }
    </div>
  `,
  styles: [`
    :host { display: block; }
  `],
})
export class StatCardComponent {
  readonly title = input<string>('');
  readonly value = input<number | string>(0);
  readonly icon = input<string>('');
  readonly trend = input<'up' | 'down' | 'flat'>();
  readonly status = input<'healthy' | 'warning' | 'critical'>();
  readonly subtitle = input<string>('');
  readonly unit = input<string>('');
  readonly loading = input<boolean>(false);
  readonly error = input<boolean>(false);

  readonly valueEl = viewChild<ElementRef<HTMLSpanElement>>('valueEl');

  get displayValue(): string | number {
    const v = this.value();
    if (typeof v === 'number') {
      return Math.round(v).toLocaleString();
    }
    return v;
  }

  get statusColor(): string {
    switch (this.status()) {
      case 'warning': return 'var(--accent-warning)';
      case 'critical': return 'var(--accent-danger)';
      case 'healthy': return 'var(--accent-success)';
      default: return 'var(--text-primary)';
    }
  }

  get trendColor(): string {
    const t = this.trend();
    if (t === 'up') return 'var(--accent-success)';
    if (t === 'down') return 'var(--accent-danger)';
    return 'var(--text-muted)';
  }
}
