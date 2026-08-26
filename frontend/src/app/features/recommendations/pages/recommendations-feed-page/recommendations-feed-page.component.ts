import { Component, OnInit, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { RecommendationsStore } from '../../store/recommendations.store';
import { BadgeComponent } from '@shared/components/badge/badge.component';
import { SkeletonLoaderComponent } from '@shared/components/skeleton-loader/skeleton-loader.component';
import { EmptyStateComponent } from '@shared/components/empty-state/empty-state.component';
import { ErrorStateComponent } from '@shared/components/error-state/error-state.component';
import type { Priority, Category, RecommendationStatus } from '../../models/recommendations.models';

@Component({
  selector: 'app-recommendations-feed-page',
  standalone: true,
  imports: [RouterLink, CommonModule, BadgeComponent, SkeletonLoaderComponent, EmptyStateComponent, ErrorStateComponent],
  template: `
    <div class="max-w-4xl mx-auto space-y-6">
      <div class="flex items-center justify-between">
        <h1 class="text-2xl font-semibold" style="color:var(--text-primary);">Recommendation Feed</h1>
        <a routerLink="/recommendations" class="text-sm" style="color:var(--text-muted);">&larr; Overview</a>
      </div>

      <div class="flex flex-wrap items-center gap-3">
        <div class="relative flex-1 min-w-[200px]">
          <input
            #searchInput
            (input)="onSearch(searchInput.value)"
            placeholder="Search recommendations..."
            class="w-full px-4 py-2.5 rounded-lg text-sm outline-none transition-colors"
            style="background:rgba(255,255,255,0.06);color:var(--text-primary);border:1px solid rgba(255,255,255,0.08);"
          />
        </div>

        <select (change)="onCategoryChange($event)" class="px-3 py-2.5 rounded-lg text-sm outline-none cursor-pointer"
          style="background:rgba(255,255,255,0.06);color:var(--text-primary);border:1px solid rgba(255,255,255,0.08);">
          <option value="">All Categories</option>
          @for (cat of categories; track cat) { <option [value]="cat">{{ cat }}</option> }
        </select>

        <select (change)="onPriorityChange($event)" class="px-3 py-2.5 rounded-lg text-sm outline-none cursor-pointer"
          style="background:rgba(255,255,255,0.06);color:var(--text-primary);border:1px solid rgba(255,255,255,0.08);">
          <option value="">All Priorities</option>
          @for (p of priorities; track p) { <option [value]="p">{{ p }}</option> }
        </select>

        <select (change)="onStatusChange($event)" class="px-3 py-2.5 rounded-lg text-sm outline-none cursor-pointer"
          style="background:rgba(255,255,255,0.06);color:var(--text-primary);border:1px solid rgba(255,255,255,0.08);">
          <option value="">All Statuses</option>
          @for (s of statuses; track s) { <option [value]="s">{{ s }}</option> }
        </select>

        <select (change)="onSortChange($event)" class="px-3 py-2.5 rounded-lg text-sm outline-none cursor-pointer"
          style="background:rgba(255,255,255,0.06);color:var(--text-primary);border:1px solid rgba(255,255,255,0.08);">
          <option value="createdAt-desc">Newest</option>
          <option value="createdAt-asc">Oldest</option>
          <option value="priority-asc">Priority ↑</option>
          <option value="priority-desc">Priority ↓</option>
          <option value="impactScore-desc">Impact ↑</option>
        </select>

        @if (hasActiveFilters()) {
          <button (click)="resetFilters()" class="text-sm underline px-2" style="color:var(--accent-danger);">Clear</button>
        }
      </div>

      @if (store.feedVm().error; as err) {
        <app-error-state [message]="err" (retry)="store.loadFeed()" />
      }

      @if (store.feedVm().loading) {
        <div class="space-y-4">@for (_ of [1,2,3,4,5]; track $index){<app-skeleton-loader type="card"/>}</div>
      } @else if (filtered().length === 0) {
        <app-empty-state icon="☰" title="No recommendations found"
          message="Try adjusting your search or filters." />
      } @else {
        <div class="space-y-3">
          @for (rec of filtered(); track rec.id) {
            <a [routerLink]="['/recommendations', rec.id]"
               class="block glass-panel rounded-xl p-4 transition-all hover:translate-x-0.5"
               style="border:1px solid rgba(255,255,255,0.06);">
              <div class="flex items-start gap-4">
                <span class="mt-0.5 text-lg">{{ priorityIcon(rec.priority) }}</span>
                <div class="flex-1 min-w-0">
                  <div class="flex items-center gap-2 mb-1">
                    <span class="text-xs font-semibold uppercase tracking-wider"
                      [style.color]="priorityColor(rec.priority)">{{ rec.priority }}</span>
                    <app-badge [variant]="rec.priority === 'critical' || rec.priority === 'high' ? 'critical' : 'low'" />
                    <span class="text-xs px-2 py-0.5 rounded-full"
                      style="background:rgba(255,255,255,0.06);color:var(--text-muted);">{{ rec.category }}</span>
                    @if (rec.entityType) {
                      <span class="text-xs" style="color:var(--text-muted);">· {{ rec.entityId }}</span>
                    }
                  </div>
                  <h3 class="text-base font-medium truncate" style="color:var(--text-primary);">{{ rec.title }}</h3>
                  <p class="text-sm mt-1 line-clamp-2" style="color:var(--text-secondary);">{{ rec.description }}</p>
                  <div class="flex items-center gap-3 mt-3 text-xs" style="color:var(--text-muted);">
                    <span>{{ relativeTime(rec.createdAt) }}</span>
                    <span>·</span>
                    <span>{{ rec.status }}</span>
                    @if (rec.impactScore > 0) {
                      <span>· Impact {{ rec.impactScore }}%</span>
                    }
                  </div>
                </div>
                <span class="text-lg" style="color:var(--text-muted);">→</span>
              </div>
            </a>
          }
        </div>

        <div class="text-center text-sm py-4" style="color:var(--text-muted);">
          Showing {{ filtered().length }} of {{ store.feedVm().data.length }} recommendations
        </div>
      }
    </div>
  `,
  styles: [':host{display:block;min-height:100%;padding-bottom:2rem;}'],
})
export class RecommendationsFeedPageComponent implements OnInit {
  protected readonly store = inject(RecommendationsStore);

  protected readonly categories: Category[] = ['sprint', 'team', 'process', 'architecture', 'security', 'performance'];
  protected readonly priorities: Priority[] = ['critical', 'high', 'medium', 'low'];
  protected readonly statuses: RecommendationStatus[] = ['pending', 'in-review', 'resolved', 'dismissed'];

  protected readonly filtered = this.store.filteredRecommendations;

  protected hasActiveFilters = () => {
    const f = this.store.filters();
    return !!(f.search || f.priorities.length || f.categories.length || f.statuses.length);
  };

  protected onSearch(value: string): void {
    this.store.updateFilters({ search: value });
  }

  protected onCategoryChange(evt: Event): void {
    const val = (evt.target as HTMLSelectElement).value;
    this.store.updateFilters({ categories: val ? [val as Category] : [] });
  }

  protected onPriorityChange(evt: Event): void {
    const val = (evt.target as HTMLSelectElement).value;
    this.store.updateFilters({ priorities: val ? [val as Priority] : [] });
  }

  protected onStatusChange(evt: Event): void {
    const val = (evt.target as HTMLSelectElement).value;
    this.store.updateFilters({ statuses: val ? [val as RecommendationStatus] : [] });
  }

  protected onSortChange(evt: Event): void {
    const val = (evt.target as HTMLSelectElement).value;
    const [sortBy, sortDir] = val.split('-') as [RecommendationFiltersSortBy, 'asc' | 'desc'];
    this.store.updateFilters({ sortBy, sortDir });
  }

  protected resetFilters(): void {
    this.store.resetFilters();
  }

  protected priorityIcon(p: Priority): string {
    return p === 'critical' ? '🔴' : p === 'high' ? '🟡' : p === 'medium' ? '🔵' : '🟢';
  }

  protected priorityColor(p: Priority): string {
    return p === 'critical' ? '#E17055' : p === 'high' ? '#FDCB6E' : p === 'medium' ? '#74B9FF' : '#00B894';
  }

  protected relativeTime(dateStr: string): string {
    const diff = Date.now() - new Date(dateStr).getTime();
    const mins = Math.floor(diff / 60000);
    if (mins < 60) return `${mins}m ago`;
    const hours = Math.floor(mins / 60);
    if (hours < 24) return `${hours}h ago`;
    const days = Math.floor(hours / 24);
    if (days < 30) return `${days}d ago`;
    return new Date(dateStr).toLocaleDateString();
  }

  ngOnInit(): void {
    if (!this.store.feedVm().data.length) this.store.loadFeed();
  }
}

type RecommendationFiltersSortBy = 'createdAt' | 'priority' | 'impactScore';
