import { Injectable } from '@angular/core';
import { Observable, forkJoin, of } from 'rxjs';
import { catchError, map } from 'rxjs/operators';
import { ApiService } from '@core/services/api.service';
import {
  ProjectHealthReport,
  SprintReport,
  SprintRiskResponse,
  RiskTrendPoint,
  RiskGraph,
  RiskGraphNode,
  RiskGraphLink,
  TeamVelocityResponse,
} from '../models/risk.models';

const PROJECT_ID = '00000000-0000-0000-0000-000000000001';
const TEAM_ID = '00000000-0000-0000-0000-000000000002';

function randomLevel(): 'low' | 'medium' | 'high' {
  const r = Math.random();
  return r < 0.4 ? 'low' : r < 0.7 ? 'medium' : 'high';
}

function randomScore(): number {
  return Math.round(Math.random() * 100);
}

function buildMockGraph(): RiskGraph {
  const nodes: RiskGraphNode[] = [
    { id: 'p1', name: 'CodePulse Nexus', type: 'project', riskLevel: 'medium', riskScore: 42 },
    { id: 's1', name: 'Sprint 24', type: 'sprint', riskLevel: 'high', riskScore: 78 },
    { id: 's2', name: 'Sprint 25', type: 'sprint', riskLevel: 'low', riskScore: 18 },
    { id: 't1', name: 'Auth Module', type: 'task', riskLevel: 'low', riskScore: 12 },
    { id: 't2', name: 'Dashboard API', type: 'task', riskLevel: 'medium', riskScore: 55 },
    { id: 't3', name: 'Report Export', type: 'task', riskLevel: 'high', riskScore: 82 },
    { id: 't4', name: 'WebSocket', type: 'task', riskLevel: 'low', riskScore: 22 },
    { id: 'tm1', name: 'Platform Team', type: 'team', riskLevel: 'medium', riskScore: 45 },
    { id: 'tm2', name: 'API Team', type: 'team', riskLevel: 'low', riskScore: 28 },
  ];

  const links: RiskGraphLink[] = [
    { source: 'p1', target: 's1' },
    { source: 'p1', target: 's2' },
    { source: 's1', target: 't1' },
    { source: 's1', target: 't2' },
    { source: 's2', target: 't3' },
    { source: 's2', target: 't4' },
    { source: 't1', target: 'tm1' },
    { source: 't2', target: 'tm2' },
    { source: 't3', target: 'tm1' },
    { source: 't4', target: 'tm2' },
    { source: 't2', target: 't1', value: 1 },
  ];

  return { nodes, links };
}

@Injectable({ providedIn: 'root' })
export class RiskApiService {
  constructor(private api: ApiService) {}

  getHealthReport(): Observable<ProjectHealthReport | null> {
    return this.api
      .get<ProjectHealthReport>(`/reports/project/${PROJECT_ID}`)
      .pipe(catchError(() => of(null)));
  }

  getSprintReport(sprintId: string): Observable<SprintReport | null> {
    return this.api
      .get<SprintReport>(`/reports/sprint/${sprintId}`)
      .pipe(catchError(() => of(null)));
  }

  getSprintRisk(sprintId: string): Observable<SprintRiskResponse | null> {
    return this.api
      .get<SprintRiskResponse>(`/ai/risk/sprint/${sprintId}`)
      .pipe(catchError(() => of(null)));
  }

  getRiskTrend(): Observable<RiskTrendPoint[]> {
    const mock: RiskTrendPoint[] = Array.from({ length: 10 }, (_, i) => ({
      week: `W${String(i + 1).padStart(2, '0')}`,
      riskScore: 30 + Math.round(Math.random() * 50),
      sprintCount: 3 + Math.round(Math.random() * 2),
    }));
    return this.api.get<RiskTrendPoint[]>('/reports/risk-trend').pipe(
      catchError(() => of(mock)),
    );
  }

  getTeamVelocity(): Observable<TeamVelocityResponse | null> {
    return this.api
      .get<TeamVelocityResponse>(`/reports/team/${TEAM_ID}/velocity`)
      .pipe(catchError(() => of(null)));
  }

  getRiskGraph(): Observable<RiskGraph> {
    return of(buildMockGraph());
  }

  getSprintIds(): Observable<string[]> {
    return of(['sprint-001', 'sprint-002']);
  }
}
