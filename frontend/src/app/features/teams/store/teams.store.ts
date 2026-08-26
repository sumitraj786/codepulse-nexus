import { Injectable, signal, computed, inject } from '@angular/core';
import { TeamsApiService } from '../services/teams-api.service';
import {
  TeamSummary, TeamDetail, MemberDetail, BurnoutHeatmapRow,
  CapacityData, VelocityData,
  TeamOverviewVm, TeamDetailVm, TeamBurnoutVm, TeamVelocityVm, TeamCapacityVm,
} from '../models/teams.models';

@Injectable({ providedIn: 'root' })
export class TeamsStore {
  private api = inject(TeamsApiService);

  // overview
  private teams = signal<TeamSummary[]>([]);
  private overviewLoading = signal(false);
  private overviewError = signal<string | null>(null);

  // detail
  private detail = signal<TeamDetail | null>(null);
  private detailLoading = signal(false);
  private detailError = signal<string | null>(null);

  // burnout
  private burnoutMembers = signal<MemberDetail[]>([]);
  private burnoutMatrix = signal<BurnoutHeatmapRow[]>([]);
  private burnoutWeekLabels = signal<string[]>([]);
  private burnoutLoading = signal(false);
  private burnoutError = signal<string | null>(null);

  // velocity
  private velocityData = signal<VelocityData[]>([]);
  private velocityLoading = signal(false);
  private velocityError = signal<string | null>(null);

  // capacity
  private capacityData = signal<CapacityData | null>(null);
  private capacityLoading = signal(false);
  private capacityError = signal<string | null>(null);

  // computed
  readonly overviewVm = computed<TeamOverviewVm>(() => {
    const t = this.teams();
    return {
      teams: t,
      totalTeams: t.length,
      totalDevelopers: t.reduce((s, x) => s + x.memberCount, 0),
      avgBurnout: t.length ? Math.round(t.reduce((s, x) => s + x.burnoutAvg, 0) / t.length) : 0,
      avgVelocity: t.length ? Math.round(t.reduce((s, x) => s + x.velocity, 0) / t.length) : 0,
      loading: this.overviewLoading(),
      error: this.overviewError(),
    };
  });

  readonly detailVm = computed<TeamDetailVm>(() => ({
    detail: this.detail(),
    burnoutMatrix: this.burnoutMatrix(),
    weekLabels: this.burnoutWeekLabels(),
    loading: this.detailLoading(),
    error: this.detailError(),
  }));

  readonly burnoutVm = computed<TeamBurnoutVm>(() => ({
    members: this.burnoutMembers(),
    burnoutMatrix: this.burnoutMatrix(),
    weekLabels: this.burnoutWeekLabels(),
    loading: this.burnoutLoading(),
    error: this.burnoutError(),
  }));

  readonly velocityVm = computed<TeamVelocityVm>(() => ({
    data: this.velocityData(),
    loading: this.velocityLoading(),
    error: this.velocityError(),
  }));

  readonly capacityVm = computed<TeamCapacityVm>(() => ({
    data: this.capacityData(),
    loading: this.capacityLoading(),
    error: this.capacityError(),
  }));

  // loaders
  loadTeams(): void {
    this.overviewLoading.set(true);
    this.overviewError.set(null);
    this.api.getTeams().subscribe({
      next: (r) => this.teams.set(r),
      error: () => this.overviewError.set('Failed to load teams'),
      complete: () => this.overviewLoading.set(false),
    });
  }

  loadTeamDetail(teamId: string): void {
    this.detailLoading.set(true);
    this.detailError.set(null);
    this.api.getTeamDetail(teamId).subscribe({
      next: (r) => this.detail.set(r),
      error: () => this.detailError.set('Failed to load team details'),
      complete: () => this.detailLoading.set(false),
    });
  }

  loadBurnout(teamId: string): void {
    this.burnoutLoading.set(true);
    this.burnoutError.set(null);
    this.api.getTeamBurnout(teamId).subscribe({
      next: (r) => {
        this.burnoutMembers.set(r.members);
        this.burnoutMatrix.set(r.matrix);
        this.burnoutWeekLabels.set(r.weekLabels);
      },
      error: () => this.burnoutError.set('Failed to load burnout data'),
      complete: () => this.burnoutLoading.set(false),
    });
  }

  loadVelocity(teamId: string): void {
    this.velocityLoading.set(true);
    this.velocityError.set(null);
    this.api.getTeamVelocity(teamId).subscribe({
      next: (r) => this.velocityData.set(r),
      error: () => this.velocityError.set('Failed to load velocity data'),
      complete: () => this.velocityLoading.set(false),
    });
  }

  loadCapacity(teamId: string): void {
    this.capacityLoading.set(true);
    this.capacityError.set(null);
    this.api.getTeamCapacity(teamId).subscribe({
      next: (r) => this.capacityData.set(r),
      error: () => this.capacityError.set('Failed to load capacity data'),
      complete: () => this.capacityLoading.set(false),
    });
  }
}
