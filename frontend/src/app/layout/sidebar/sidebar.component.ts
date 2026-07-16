import { Component, output, signal } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { NgClass } from '@angular/common';
import { MatTooltipModule } from '@angular/material/tooltip';

interface NavItem {
  path: string;
  label: string;
  icon: string;
  badge?: number;
}

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [RouterLink, RouterLinkActive, NgClass, MatTooltipModule],
  template: `
    <aside
      class="sidebar h-full flex flex-col border-r transition-all duration-300 overflow-hidden"
      [ngClass]="expanded() ? 'w-[240px]' : 'w-[64px]'"
      style="border-color: var(--border-subtle); background: var(--bg-secondary);"
    >
      <!-- Logo -->
      <div class="flex items-center h-14 px-4 border-b shrink-0" style="border-color: var(--border-subtle);">
        <div class="w-8 h-8 rounded-lg flex items-center justify-center shrink-0" style="background: var(--accent-primary);">
          <span class="text-white font-bold text-sm">CN</span>
        </div>
        @if (expanded()) {
          <span class="ml-3 font-semibold text-sm whitespace-nowrap" style="color: var(--text-primary);">
            CodePulse
          </span>
        }
      </div>

      <!-- Nav items -->
      <nav class="flex-1 px-2 py-4 space-y-1 overflow-y-auto">
        @for (item of navItems; track item.path) {
          <a
            [routerLink]="item.path"
            routerLinkActive="active-link"
            #rla="routerLinkActive"
            class="nav-item flex items-center h-10 px-3 rounded-lg text-sm transition-all duration-200 whitespace-nowrap"
            [ngClass]="{
              'justify-center': !expanded(),
              'bg-white/5': rla.isActive,
            }"
            [style]="{
              color: rla.isActive ? 'var(--accent-primary)' : 'var(--text-secondary)',
            }"
            [matTooltip]="!expanded() ? item.label : ''"
            matTooltipPosition="right"
          >
            <span class="nav-icon text-lg shrink-0">{{ item.icon }}</span>
            @if (expanded()) {
              <span class="ml-3">{{ item.label }}</span>
            }
            @if (expanded() && item.badge) {
              <span
                class="ml-auto text-xs font-medium px-2 py-0.5 rounded-full"
                style="background: var(--accent-danger); color: white;"
              >
                {{ item.badge }}
              </span>
            }
          </a>
        }
      </nav>

      <!-- Collapse toggle -->
      <div class="p-3 border-t shrink-0" style="border-color: var(--border-subtle);">
        <button
          (click)="toggle()"
          class="flex items-center justify-center w-full h-9 rounded-lg text-sm transition-colors duration-200"
          [style]="{ color: 'var(--text-muted)' }"
          style="hover:background: var(--bg-hover);"
        >
          {{ expanded() ? '◀ Collapse' : '▶' }}
        </button>
      </div>
    </aside>
  `,
  styles: [`
    :host { display: block; height: 100%; }
    .nav-item:hover { background: var(--bg-hover); color: var(--text-primary) !important; }
    .active-link { color: var(--accent-primary) !important; }
    .active-link .nav-icon { filter: brightness(1.2); }
  `],
})
export class SidebarComponent {
  readonly expanded = signal(true);
  readonly toggleSidebar = output<boolean>();

  readonly navItems: NavItem[] = [
    { path: '/dashboard', label: 'Command Center', icon: '◆' },
    { path: '/risk/overview', label: 'Delivery Risk', icon: '⬡' },
    { path: '/teams', label: 'Teams', icon: '◈' },
    { path: '/recommendations', label: 'Recommendations', icon: '✦' },
    { path: '/reports', label: 'Reports', icon: '▤' },
    { path: '/settings', label: 'Settings', icon: '⚙' },
  ];

  toggle(): void {
    this.expanded.update((v) => !v);
    this.toggleSidebar.emit(this.expanded());
  }
}
