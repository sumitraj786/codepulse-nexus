import { Routes } from '@angular/router';

export const teamRoutes: Routes = [
  {
    path: '',
    pathMatch: 'full',
    loadComponent: () =>
      import('./pages/team-list-page/team-list-page.component').then((m) => m.TeamListPageComponent),
  },
  {
    path: ':id',
    loadComponent: () =>
      import('./pages/team-detail-page/team-detail-page.component').then((m) => m.TeamDetailPageComponent),
  },
  {
    path: ':id/burnout',
    loadComponent: () =>
      import('./pages/team-burnout-page/team-burnout-page.component').then((m) => m.TeamBurnoutPageComponent),
  },
  {
    path: ':id/velocity',
    loadComponent: () =>
      import('./pages/team-velocity-page/team-velocity-page.component').then((m) => m.TeamVelocityPageComponent),
  },
  {
    path: ':id/capacity',
    loadComponent: () =>
      import('./pages/team-capacity-page/team-capacity-page.component').then((m) => m.TeamCapacityPageComponent),
  },
];
