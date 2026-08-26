import { Injectable, signal, computed, inject } from '@angular/core';
import { RecommendationsApiService } from '../services/recommendations-api.service';
import type {
  Recommendation,
  RecommendationOverview,
  RecommendationFilters,
  RecommendationOverviewVm,
  RecommendationFeedVm,
  RecommendationDetailVm,
  RecommendationTimelineVm,
  TimelineWeekBucket,
  Priority,
  Category,
  RecommendationStatus,
} from '../models/recommendations.models';

const DEFAULT_FILTERS: RecommendationFilters = {
  search: '',
  priorities: [],
  categories: [],
  statuses: [],
  sortBy: 'createdAt',
  sortDir: 'desc',
};

@Injectable({ providedIn: 'root' })
export class RecommendationsStore {
  private api = inject(RecommendationsApiService);

  private overview = signal<RecommendationOverview | null>(null);
  private overviewLoading = signal(false);
  private overviewError = signal<string | null>(null);

  private recommendations = signal<Recommendation[]>([]);
  private feedLoading = signal(false);
  private feedError = signal<string | null>(null);
  readonly filters = signal<RecommendationFilters>(DEFAULT_FILTERS);

  private selectedRecommendation = signal<Recommendation | null>(null);
  private detailLoading = signal(false);
  private detailError = signal<string | null>(null);

  private timelineData = signal<Recommendation[]>([]);
  private timelineLoading = signal(false);
  private timelineError = signal<string | null>(null);

  readonly overviewVm = computed<RecommendationOverviewVm>(() => ({
    data: this.overview(),
    loading: this.overviewLoading(),
    error: this.overviewError(),
  }));

  readonly feedVm = computed<RecommendationFeedVm>(() => ({
    data: this.recommendations(),
    loading: this.feedLoading(),
    error: this.feedError(),
  }));

  readonly detailVm = computed<RecommendationDetailVm>(() => ({
    data: this.selectedRecommendation(),
    loading: this.detailLoading(),
    error: this.detailError(),
  }));

  readonly timelineVm = computed<RecommendationTimelineVm>(() => {
    const items = this.timelineData();
    return {
      data: items,
      weekBuckets: this.buildWeekBuckets(items),
      totalResolved: items.filter((r) => r.status === 'resolved').length,
      totalPending: items.filter((r) => r.status === 'pending' || r.status === 'in-review').length,
      loading: this.timelineLoading(),
      error: this.timelineError(),
    };
  });

  readonly filteredRecommendations = computed(() => {
    const items = this.recommendations();
    const f = this.filters();
    let result = [...items];

    if (f.search) {
      const q = f.search.toLowerCase();
      result = result.filter(
        (r) =>
          r.title.toLowerCase().includes(q) ||
          r.description.toLowerCase().includes(q) ||
          r.tags.some((t) => t.toLowerCase().includes(q)),
      );
    }
    if (f.priorities.length) result = result.filter((r) => f.priorities.includes(r.priority));
    if (f.categories.length) result = result.filter((r) => f.categories.includes(r.category));
    if (f.statuses.length) result = result.filter((r) => f.statuses.includes(r.status));

    result.sort((a, b) => {
      let cmp = 0;
      switch (f.sortBy) {
        case 'createdAt':
          cmp = new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
          break;
        case 'priority':
          cmp = (PRIORITY_ORDER[a.priority] ?? 0) - (PRIORITY_ORDER[b.priority] ?? 0);
          break;
        case 'impactScore':
          cmp = a.impactScore - b.impactScore;
          break;
      }
      return f.sortDir === 'desc' ? -cmp : cmp;
    });

    return result;
  });

  readonly aiInsights = computed(() => {
    const ov = this.overview();
    if (!ov) return [];
    const insights: string[] = [];
    const total = ov.total || 1;
    if (ov.criticalCount > 0) {
      insights.push(
        `${ov.criticalCount} critical recommendation${ov.criticalCount > 1 ? 's' : ''} require immediate attention — focus on ${this.topCategory()} risks first.`,
      );
    }
    if (ov.resolutionRate < 40) {
      insights.push(
        `Resolution rate is ${ov.resolutionRate}% — consider allocating more time to addressing open recommendations.`,
      );
    }
    if (ov.avgImpactScore > 60) {
      insights.push(
        `Average impact score of ${ov.avgImpactScore}% indicates high-severity recommendations — prioritize resolution workflows.`,
      );
    }
    if (insights.length === 0) {
      insights.push('All recommendation metrics are within healthy thresholds.');
    }
    return insights;
  });

  private topCategory(): string {
    const dist = this.overview()?.categoryDistribution ?? [];
    if (!dist.length) return 'process';
    return dist.reduce((a, b) => (a.count > b.count ? a : b)).category;
  }

  private buildWeekBuckets(items: Recommendation[]): TimelineWeekBucket[] {
    if (!items.length) return [];
    const now = new Date();
    const weeks: TimelineWeekBucket[] = [];
    for (let i = 11; i >= 0; i--) {
      const d = new Date(now);
      d.setDate(d.getDate() - i * 7);
      const weekStart = d.toISOString().slice(0, 10);
      const weekLabel = `W${Math.ceil((i + 1) / 4)}`;
      weeks.push({ week: weekLabel, created: 0, resolved: 0, weekStart });
    }
    for (const rec of items) {
      const createdDate = new Date(rec.createdAt).toISOString().slice(0, 10);
      const createdWeek = weeks.find(
        (w) => createdDate >= w.weekStart && createdDate < addDays(w.weekStart, 7),
      );
      if (createdWeek) createdWeek.created++;
      if (rec.resolvedAt) {
        const resolvedDate = new Date(rec.resolvedAt).toISOString().slice(0, 10);
        const resolvedWeek = weeks.find(
          (w) => resolvedDate >= w.weekStart && resolvedDate < addDays(w.weekStart, 7),
        );
        if (resolvedWeek) resolvedWeek.resolved++;
      }
    }
    return weeks;
  }

  loadOverview(): void {
    this.overviewLoading.set(true);
    this.overviewError.set(null);
    this.api.getOverview().subscribe({
      next: (r) => this.overview.set(r),
      error: () => this.overviewError.set('Failed to load recommendation overview'),
      complete: () => this.overviewLoading.set(false),
    });
  }

  loadFeed(): void {
    this.feedLoading.set(true);
    this.feedError.set(null);
    this.api.getAll().subscribe({
      next: (r) => this.recommendations.set(r),
      error: () => this.feedError.set('Failed to load recommendations'),
      complete: () => this.feedLoading.set(false),
    });
  }

  loadDetail(id: string): void {
    this.detailLoading.set(true);
    this.detailError.set(null);
    this.selectedRecommendation.set(null);
    this.api.getById(id).subscribe({
      next: (r) => this.selectedRecommendation.set(r),
      error: () => this.detailError.set('Failed to load recommendation'),
      complete: () => this.detailLoading.set(false),
    });
  }

  loadTimeline(): void {
    this.timelineLoading.set(true);
    this.timelineError.set(null);
    this.api.getTimeline().subscribe({
      next: (r) => this.timelineData.set(r),
      error: () => this.timelineError.set('Failed to load timeline'),
      complete: () => this.timelineLoading.set(false),
    });
  }

  updateFilters(partial: Partial<RecommendationFilters>): void {
    this.filters.update((f) => ({ ...f, ...partial }));
  }

  resetFilters(): void {
    this.filters.set(DEFAULT_FILTERS);
  }
}

const PRIORITY_ORDER: Record<Priority, number> = { critical: 0, high: 1, medium: 2, low: 3 };

function addDays(dateStr: string, days: number): string {
  const d = new Date(dateStr);
  d.setDate(d.getDate() + days);
  return d.toISOString().slice(0, 10);
}
