import { Component, inject } from '@angular/core';
import { Router } from '@angular/router';
import { MatBadge } from '@angular/material/badge';
import { MatMenuModule } from '@angular/material/menu';
import { MatDividerModule } from '@angular/material/divider';
import { MatTooltipModule } from '@angular/material/tooltip';
import { ThemeService } from '@core/services/theme.service';

@Component({
  selector: 'app-topbar',
  standalone: true,
  imports: [MatBadge, MatMenuModule, MatDividerModule, MatTooltipModule],
  template: `
    <header
      class="topbar flex items-center h-14 px-4 border-b shrink-0"
      style="border-color: var(--border-subtle); background: var(--bg-secondary);"
    >
      <!-- Breadcrumb -->
      <div class="flex items-center gap-2 text-sm" style="color: var(--text-secondary);">
        <span>{{ breadcrumb }}</span>
      </div>

      <div class="ml-auto flex items-center gap-2">
        <!-- Theme toggle -->
        <button
          (click)="themeService.toggle()"
          class="w-9 h-9 flex items-center justify-center rounded-lg transition-colors"
          [style]="{ color: 'var(--text-secondary)' }"
          style="hover:background: var(--bg-hover);"
          [matTooltip]="themeService.theme() === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'"
        >
          {{ themeService.theme() === 'dark' ? '☀' : '☾' }}
        </button>

        <!-- Notifications -->
        <button
          class="w-9 h-9 flex items-center justify-center rounded-lg transition-colors relative"
          [style]="{ color: 'var(--text-secondary)' }"
          style="hover:background: var(--bg-hover);"
          [matBadge]="notificationCount"
          matBadgeSize="small"
          matBadgeColor="warn"
        >
          🔔
        </button>

        <!-- Avatar -->
        <button
          class="w-9 h-9 flex items-center justify-center rounded-full transition-colors ml-1"
          style="background: var(--accent-primary); color: white; font-size: 13px; font-weight: 600;"
          [matMenuTriggerFor]="userMenu"
        >
          {{ initials }}
        </button>

        <mat-menu #userMenu="matMenu" xPosition="before" class="user-menu">
          <button mat-menu-item disabled class="text-xs opacity-60" style="color: var(--text-muted);">
            {{ userName }}
          </button>
          <mat-divider />
          <button mat-menu-item (click)="onLogout()">
            <span style="color: var(--accent-danger);">Sign out</span>
          </button>
        </mat-menu>
      </div>
    </header>
  `,
  styles: [`
    :host { display: block; }
  `],
})
export class TopbarComponent {
  readonly themeService = inject(ThemeService);
  private router = inject(Router);

  readonly breadcrumb = 'Command Center';
  readonly notificationCount = 3;
  readonly userName = 'Admin User';
  readonly initials = 'AU';

  onLogout(): void {
    this.router.navigate(['/auth/login']);
  }
}
