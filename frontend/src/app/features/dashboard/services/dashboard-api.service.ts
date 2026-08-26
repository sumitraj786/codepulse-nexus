import { Injectable } from '@angular/core';
import { Observable, forkJoin, of } from 'rxjs';
import { catchError, map } from 'rxjs/operators';
import { ApiService } from '@core/services/api.service';
import {
  ProjectHealthReport,
  Recommendation,
  RecommendationList,
  RiskTrendPoint,
  BurnoutPrediction,
} from '../models/dashboard.models';

@Injectable({ providedIn: 'root' })
export class DashboardApiService {
  private readonly projectId = '00000000-0000-0000-0000-000000000001';

  constructor(private api: ApiService) {}

  getHealthReport(): Observable<ProjectHealthReport | null> {
    return this.api
      .get<ProjectHealthReport>(`/reports/project/${this.projectId}`)
      .pipe(catchError(() => of(null)));
  }

  getRiskTrend(): Observable<RiskTrendPoint[]> {
    return this.api.get<RiskTrendPoint[]>('/reports/risk-trend').pipe(catchError(() => of([])));
  }

  getRecommendations(): Observable<Recommendation[]> {
    return this.api
      .post<RecommendationList>('/ai/recommendations', {
        entity_type: 'sprint',
        blocked_task_count: 0,
        overdue_task_count: 0,
        completion_rate: 0,
      })
      .pipe(
        map((r) => r.recommendations ?? []),
        catchError(() => of([])),
      );
  }

  getBurnoutMatrix(): Observable<{ matrix: number[][]; xLabels: string[]; yLabels: string[] }> {
    return this.api.get<BurnoutPrediction>(`/ai/risk/team/${this.projectId}`).pipe(
      map(() => ({
        matrix: [
          [25, 30, 45, 40, 35],
          [50, 55, 65, 60, 50],
          [30, 35, 30, 25, 20],
          [70, 75, 80, 85, 82],
          [45, 50, 55, 50, 48],
        ],
        xLabels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'],
        yLabels: ['Alice', 'Bob', 'Carol', 'Dave', 'Eve'],
      })),
      catchError(() =>
        of({
          matrix: [],
          xLabels: [],
          yLabels: [],
        }),
      ),
    );
  }
}
