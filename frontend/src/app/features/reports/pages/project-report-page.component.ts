import { Component } from '@angular/core';

@Component({
  standalone: true,
  template: `
    <div class="flex items-center justify-center h-full" style="color: var(--text-secondary);">
      <div class="text-center">
        <div class="text-6xl mb-4">▤</div>
        <h1>Project Report</h1>
        <p class="mt-2" style="color: var(--text-muted);">Project reports coming soon</p>
      </div>
    </div>
  `,
})
export class ProjectReportPageComponent {}
