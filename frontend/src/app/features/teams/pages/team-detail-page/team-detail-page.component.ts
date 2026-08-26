import { Component, OnInit, inject } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { TeamsStore } from '../../store/teams.store';
import { GaugeChartComponent } from '@shared/components/gauge-chart/gauge-chart.component';
import { TrendChartComponent } from '@shared/components/trend-chart/trend-chart.component';
import { TeamRadarWidget } from '../../widgets/team-radar/team-radar.widget';
import { StatCardComponent } from '@shared/components/stat-card/stat-card.component';
import { SkeletonLoaderComponent } from '@shared/components/skeleton-loader/skeleton-loader.component';

@Component({
  selector: 'app-team-detail-page',
  standalone: true,
  imports: [RouterLink, GaugeChartComponent, TrendChartComponent, TeamRadarWidget, StatCardComponent, SkeletonLoaderComponent],
  template: `
    <div class="max-w-7xl mx-auto space-y-6">
      <div class="flex items-center gap-3">
        <a routerLink="/teams" class="text-sm" style="color:var(--text-muted);">&larr; All Teams</a>
        <span style="color:var(--text-muted);">/</span>
        <h1 class="text-2xl font-semibold" style="color:var(--text-primary);">{{ store.detailVm().detail?.name ?? 'Team' }}</h1>
      </div>

      @if (store.detailVm().error; as err) {
        <div class="flex items-center gap-3 px-4 py-3 rounded-xl text-sm" style="background:rgba(225,112,85,0.15);color:var(--accent-danger);">
          <span>⚠</span><span class="flex-1">{{ err }}</span>
          <button (click)="store.loadTeamDetail(teamId)" class="underline">Retry</button>
        </div>
      }

      @if (store.detailVm().loading) {
        <div class="grid grid-cols-2 lg:grid-cols-4 gap-4">@for (_ of [1,2,3,4]; track $index){<app-skeleton-loader type="card"/>}</div>
        <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">@for (_ of [1,2,3]; track $index){<app-skeleton-loader type="chart"/>}</div>
      } @else {
        <div class="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <app-stat-card title="Health Score" [value]="store.detailVm().detail?.healthScore ?? 0" icon="◈" [unit]="'%'" [status]="healthStatus()" />
          <app-stat-card title="Sprint Capacity" [value]="store.detailVm().detail?.sprintCapacity ?? 0" icon="⚡" [unit]="'%'" />
          <app-stat-card title="Active Sprints" [value]="store.detailVm().detail?.activeSprints ?? 0" icon="◉" />
          <app-stat-card title="Members" [value]="store.detailVm().detail?.members?.length ?? 0" icon="◈" />
        </div>

        <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <app-gauge-chart [value]="store.detailVm().detail?.healthScore ?? 0" title="Team Health" [height]="240" />
          <widget-team-radar [data]="store.detailVm().detail?.workloadDistribution ?? []" />
          <app-trend-chart
            [series]="velocitySeries()"
            [labels]="velocityLabels()"
            title="Velocity Trend (7 sprints)"
            [height]="280"
          />
        </div>
      }
    </div>
  `,
  styles: [':host{display:block;min-height:100%;}'],
})
export class TeamDetailPageComponent implements OnInit {
  private route = inject(ActivatedRoute);
  protected readonly store = inject(TeamsStore);
  protected teamId = '';

  protected healthStatus = () =>
    (this.store.detailVm().detail?.healthScore ?? 100) >= 70 ? 'healthy'
    : (this.store.detailVm().detail?.healthScore ?? 100) >= 40 ? 'warning'
    : 'critical';

  protected velocitySeries = () => {
    const d = this.store.detailVm().detail?.velocityTrend;
    return d ? [{ name: 'Velocity', data: d, color: '#00B894' }] : [];
  };

  protected velocityLabels = () =>
    this.store.detailVm().detail?.velocityTrend?.map((_, i) => `S${i + 1}`) ?? [];

  ngOnInit(): void {
    this.teamId = this.route.snapshot.params['id'] ?? 'team-1';
    this.store.loadTeamDetail(this.teamId);
  }
}
