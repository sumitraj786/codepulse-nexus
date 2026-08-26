import { Routes } from '@angular/router';

export const riskRoutes: Routes = [
  {
    path: '',
    pathMatch: 'full',
    redirectTo: 'overview',
  },
  {
    path: 'overview',
    loadComponent: () =>
      import('./pages/risk-overview-page/risk-overview-page.component').then(
        (m) => m.RiskOverviewPageComponent,
      ),
  },
  {
    path: 'sprint/:id',
    loadComponent: () =>
      import('./pages/sprint-risk-page/sprint-risk-page.component').then(
        (m) => m.SprintRiskPageComponent,
      ),
  },
  {
    path: 'project/:id',
    loadComponent: () =>
      import('./pages/project-risk-page/project-risk-page.component').then(
        (m) => m.ProjectRiskPageComponent,
      ),
  },
];
