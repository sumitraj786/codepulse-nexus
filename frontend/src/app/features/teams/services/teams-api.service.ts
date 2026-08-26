import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';
import { catchError, map } from 'rxjs/operators';
import { ApiService } from '@core/services/api.service';
import {
  TeamSummary, TeamDetail, MemberDetail,
  BurnoutHeatmapRow, CapacityData, VelocityData,
} from '../models/teams.models';

const MOCK_TEAMS: TeamSummary[] = [
  { id: 'team-1', name: 'Platform Core', memberCount: 6, velocity: 47, burnoutAvg: 38, completionRate: 82, riskLevel: 'low' },
  { id: 'team-2', name: 'API Gateway', memberCount: 5, velocity: 52, burnoutAvg: 55, completionRate: 74, riskLevel: 'medium' },
  { id: 'team-3', name: 'Frontend Platform', memberCount: 7, velocity: 41, burnoutAvg: 62, completionRate: 68, riskLevel: 'medium' },
  { id: 'team-4', name: 'ML Pipeline', memberCount: 4, velocity: 33, burnoutAvg: 78, completionRate: 55, riskLevel: 'high' },
];

const MOCK_MEMBERS: MemberDetail[] = [
  { id: 'u1', name: 'Alice Chen', role: 'Senior', burnoutScore: 25, burnoutLevel: 'low', workloadPercentage: 45, activeTasks: 3, overdueTasks: 0, completedTasks: 12, velocity: 18 },
  { id: 'u2', name: 'Bob Martinez', role: 'Lead', burnoutScore: 48, burnoutLevel: 'medium', workloadPercentage: 68, activeTasks: 5, overdueTasks: 1, completedTasks: 9, velocity: 14 },
  { id: 'u3', name: 'Carol Smith', role: 'Developer', burnoutScore: 72, burnoutLevel: 'high', workloadPercentage: 92, activeTasks: 8, overdueTasks: 3, completedTasks: 5, velocity: 8 },
  { id: 'u4', name: 'David Kim', role: 'Developer', burnoutScore: 35, burnoutLevel: 'low', workloadPercentage: 52, activeTasks: 4, overdueTasks: 1, completedTasks: 10, velocity: 15 },
  { id: 'u5', name: 'Eve Johnson', role: 'Senior', burnoutScore: 60, burnoutLevel: 'medium', workloadPercentage: 78, activeTasks: 6, overdueTasks: 2, completedTasks: 7, velocity: 11 },
  { id: 'u6', name: 'Frank Lee', role: 'Developer', burnoutScore: 20, burnoutLevel: 'low', workloadPercentage: 35, activeTasks: 2, overdueTasks: 0, completedTasks: 14, velocity: 20 },
];

function buildBurnoutMatrix(members: MemberDetail[]): BurnoutHeatmapRow[] {
  return members.map((m) => ({
    memberName: m.name,
    scores: Array.from({ length: 8 }, () =>
      Math.round(Math.max(0, m.burnoutScore + (Math.random() - 0.5) * 30)),
    ),
  }));
}

@Injectable({ providedIn: 'root' })
export class TeamsApiService {
  constructor(private api: ApiService) {}

  getTeams(): Observable<TeamSummary[]> {
    return this.api.get<TeamSummary[]>('/reports/teams').pipe(catchError(() => of(MOCK_TEAMS)));
  }

  getTeamDetail(teamId: string): Observable<TeamDetail> {
    const members = MOCK_MEMBERS.map((m) => ({ ...m }));
    return this.api.get<TeamDetail>(`/reports/team/${teamId}/detail`).pipe(
      catchError(() =>
        of({
          id: teamId,
          name: MOCK_TEAMS.find((t) => t.id === teamId)?.name ?? 'Unknown Team',
          members,
          healthScore: 62,
          sprintCapacity: 85,
          activeSprints: 2,
          velocityTrend: [38, 42, 45, 41, 48, 52, 47],
          workloadDistribution: [
            { name: 'Development', value: 60 },
            { name: 'Review', value: 15 },
            { name: 'Meetings', value: 12 },
            { name: 'Support', value: 8 },
            { name: 'Other', value: 5 },
          ],
        }),
      ),
    );
  }

  getTeamBurnout(teamId: string): Observable<{ members: MemberDetail[]; matrix: BurnoutHeatmapRow[]; weekLabels: string[] }> {
    const members = MOCK_MEMBERS.map((m) => ({ ...m }));
    return this.api.get(`/ai/risk/team/${teamId}`).pipe(
      map(() => ({ members, matrix: buildBurnoutMatrix(members), weekLabels: Array.from({ length: 8 }, (_, i) => `W${i + 19}`) })),
      catchError(() => of({ members, matrix: buildBurnoutMatrix(members), weekLabels: Array.from({ length: 8 }, (_, i) => `W${i + 19}`) })),
    );
  }

  getTeamVelocity(teamId: string): Observable<VelocityData[]> {
    const mock: VelocityData[] = [
      { sprint: 'Sprint 20', planned: 45, completed: 38, forecast: 40 },
      { sprint: 'Sprint 21', planned: 50, completed: 42, forecast: 44 },
      { sprint: 'Sprint 22', planned: 48, completed: 45, forecast: 45 },
      { sprint: 'Sprint 23', planned: 52, completed: 41, forecast: 43 },
      { sprint: 'Sprint 24', planned: 55, completed: 48, forecast: 47 },
      { sprint: 'Sprint 25', planned: 50, completed: 52, forecast: 50 },
      { sprint: 'Sprint 26', planned: 54, completed: 47, forecast: 49 },
    ];
    return this.api.get<VelocityData[]>(`/reports/team/${teamId}/velocity`).pipe(catchError(() => of(mock)));
  }

  getTeamCapacity(teamId: string): Observable<CapacityData> {
    return of({
      teamId,
      totalCapacity: 100,
      allocated: 78,
      predictedOverload: 92,
      sprintAllocations: [
        { sprint: 'Sprint 24', allocated: 72, available: 100 },
        { sprint: 'Sprint 25', allocated: 78, available: 100 },
        { sprint: 'Sprint 26', allocated: 85, available: 100 },
        { sprint: 'Sprint 27', allocated: 92, available: 100 },
      ],
    });
  }
}
