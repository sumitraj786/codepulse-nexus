import { Component, inject } from '@angular/core';
import { LoadingService } from '@core/services/loading.service';

@Component({
  selector: 'app-loading-indicator',
  standalone: true,
  template: `
    @if (loadingService.loading()) {
      <div class="loading-bar fixed top-0 left-0 right-0 z-[9999] h-[3px]">
        <div class="bar h-full w-full"></div>
      </div>
    }
  `,
  styles: [`
    .loading-bar {
      .bar {
        background: linear-gradient(
          90deg,
          var(--accent-primary),
          var(--accent-secondary),
          var(--accent-success),
          var(--accent-primary)
        );
        background-size: 300% 100%;
        animation: loadingSlide 1.5s ease infinite;
      }
    }

    @keyframes loadingSlide {
      0% { background-position: 0% 0; }
      100% { background-position: 300% 0; }
    }
  `],
})
export class LoadingIndicatorComponent {
  protected readonly loadingService = inject(LoadingService);
}
