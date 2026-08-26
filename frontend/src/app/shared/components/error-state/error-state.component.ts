import { Component, input, output } from '@angular/core';

@Component({
  selector: 'app-error-state',
  standalone: true,
  template: `
    <div class="error-state flex flex-col items-center justify-center py-12 px-6 text-center">
      <div class="text-5xl mb-4" style="color: var(--accent-danger);">⚠</div>
      <h3 class="text-lg font-semibold mb-1" style="color: var(--text-primary);">Something went wrong</h3>
      <p class="text-sm max-w-md mb-6" style="color: var(--text-muted);">{{ message() }}</p>
      @if (retryLabel()) {
        <button
          (click)="retry.emit()"
          class="px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200"
          style="background: var(--accent-primary); color: white; hover:opacity-0.9;"
        >
          {{ retryLabel() }}
        </button>
      }
    </div>
  `,
  styles: [`
    :host { display: block; }
  `],
})
export class ErrorStateComponent {
  readonly message = input<string>('An unexpected error occurred. Please try again.');
  readonly retryLabel = input<string>('Try again');
  readonly retry = output<void>();
}
