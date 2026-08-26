import { Routes } from '@angular/router';

export const recommendationRoutes: Routes = [
  {
    path: '',
    pathMatch: 'full',
    loadComponent: () =>
      import('./pages/recommendations-overview-page/recommendations-overview-page.component').then(
        (m) => m.RecommendationsOverviewPageComponent,
      ),
  },
  {
    path: 'feed',
    loadComponent: () =>
      import('./pages/recommendations-feed-page/recommendations-feed-page.component').then(
        (m) => m.RecommendationsFeedPageComponent,
      ),
  },
  {
    path: 'timeline',
    loadComponent: () =>
      import('./pages/recommendations-timeline-page/recommendations-timeline-page.component').then(
        (m) => m.RecommendationsTimelinePageComponent,
      ),
  },
  {
    path: ':id',
    loadComponent: () =>
      import('./pages/recommendations-detail-page/recommendations-detail-page.component').then(
        (m) => m.RecommendationsDetailPageComponent,
      ),
  },
];
