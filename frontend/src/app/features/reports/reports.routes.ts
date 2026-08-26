import { Routes } from '@angular/router';

export const reportRoutes: Routes = [
  {
    path: '',
    pathMatch: 'full',
    redirectTo: '/dashboard',
  },
  {
    path: 'project/:id',
    loadComponent: () =>
      import('./pages/project-report-page.component').then(
        (m) => m.ProjectReportPageComponent,
      ),
  },
  {
    path: 'sprint/:id',
    loadComponent: () =>
      import('./pages/sprint-report-page.component').then(
        (m) => m.SprintReportPageComponent,
      ),
  },
];
