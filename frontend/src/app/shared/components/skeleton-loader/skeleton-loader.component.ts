import { Component, input } from '@angular/core';
import { SkeletonType } from '@shared/charts/chart-options';

@Component({
  selector: 'app-skeleton-loader',
  standalone: true,
  template: `
    @switch (type()) {
      @case ('card') {
        <div class="skeleton-card space-y-3 p-1">
          <div class="skeleton h-3 w-1/3 rounded"></div>
          <div class="skeleton h-8 w-2/3 rounded"></div>
          <div class="skeleton h-3 w-1/2 rounded"></div>
        </div>
      }
      @case ('chart') {
        <div class="skeleton-chart space-y-2 p-1">
          <div class="skeleton h-3 w-1/4 rounded"></div>
          <div class="skeleton h-[200px] w-full rounded-xl"></div>
        </div>
      }
      @case ('table') {
        <div class="skeleton-table space-y-3 p-1">
          @for (_ of [1,2,3,4,5]; track $index) {
            <div class="flex gap-4">
              <div class="skeleton h-4 w-1/4 rounded"></div>
              <div class="skeleton h-4 w-1/4 rounded"></div>
              <div class="skeleton h-4 w-1/4 rounded"></div>
              <div class="skeleton h-4 w-1/6 rounded"></div>
            </div>
          }
        </div>
      }
      @default {
        <div class="skeleton h-4 w-full rounded"></div>
      }
    }
  `,
  styles: [`
    .skeleton {
      background: linear-gradient(
        90deg,
        var(--bg-tertiary) 25%,
        var(--bg-hover) 50%,
        var(--bg-tertiary) 75%
      );
      background-size: 200% 100%;
      animation: shimmer 2s linear infinite;
    }

    .skeleton-card, .skeleton-chart, .skeleton-table {
      animation: fadeIn 0.3s ease-out;
    }

    @keyframes shimmer {
      0% { background-position: -200% 0; }
      100% { background-position: 200% 0; }
    }

    @keyframes fadeIn {
      from { opacity: 0; }
      to { opacity: 1; }
    }
  `],
})
export class SkeletonLoaderComponent {
  readonly type = input<SkeletonType>('card');
}
