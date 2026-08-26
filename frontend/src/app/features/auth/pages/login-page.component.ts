import { Component } from '@angular/core';

@Component({
  standalone: true,
  template: `
    <div class="h-screen flex items-center justify-center" style="background: var(--bg-primary);">
      <div class="text-center">
        <div class="w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-6" style="background: var(--accent-primary);">
          <span class="text-white font-bold text-2xl">CN</span>
        </div>
        <h1 class="mb-2">Welcome back</h1>
        <p class="mb-8" style="color: var(--text-muted);">Sign in to CodePulse Nexus</p>
        <p class="text-sm" style="color: var(--text-muted);">Login page coming soon</p>
      </div>
    </div>
  `,
})
export class LoginPageComponent {}
