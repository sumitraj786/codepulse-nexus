import { Component, input, output } from '@angular/core';

@Component({
  selector: 'app-empty-state',
  standalone: true,
  template: `
    <div class="empty-state flex flex-col items-center justify-center py-12 px-6 text-center">
      @if (icon()) {
        <div class="text-5xl mb-4" style="color: var(--text-muted);">{{ icon() }}</div>
      }
      <h3 class="text-lg font-semibold mb-1" style="color: var(--text-primary);">{{ title() }}</h3>
      <p class="text-sm max-w-md mb-6" style="color: var(--text-muted);">{{ message() }}</p>
      @if (actionLabel()) {
        <button
          (click)="action.emit()"
          class="px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200"
          style="background: var(--accent-primary); color: white; hover:opacity-0.9;"
        >
          {{ actionLabel() }}
        </button>
      }
    </div>
  `,
  styles: [`
    :host { display: block; }
  `],
})
export class EmptyStateComponent {
  readonly icon = input<string>('');
  readonly title = input<string>('No data');
  readonly message = input<string>('Nothing to display yet.');
  readonly actionLabel = input<string>('');
  readonly action = output<void>();
}
