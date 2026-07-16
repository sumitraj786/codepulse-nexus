import { Component, OnInit, inject } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { TeamsStore } from '../../store/teams.store';
import { VelocityTrendWidget } from '../../widgets/velocity-trend/velocity-trend.widget';
import { StatCardComponent } from '@shared/components/stat-card/stat-card.component';
import { SkeletonLoaderComponent } from '@shared/components/skeleton-loader/skeleton-loader.component';
import { SeriesConfig } from '@shared/charts/chart-options';
import { TrendChartComponent } from '@shared/components/trend-chart/trend-chart.component';

@Component({
  selector: 'app-team-velocity-page',
  standalone: true,
  imports: [RouterLink, VelocityTrendWidget, TrendChartComponent, StatCardComponent, SkeletonLoaderComponent],
  template: `
    <div class="max-w-7xl mx-auto space-y-6">
      <div class="flex items-center gap-3">
        <a routerLink="/teams" class="text-sm" style="color:var(--text-muted);">&larr; All Teams</a>
        <span style="color:var(--text-muted);">/</span>
        <h1 class="text-2xl font-semibold" style="color:var(--text-primary);">Velocity Analytics</h1>
      </div>

      @if (store.velocityVm().error; as err) {
        <div class="flex items-center gap-3 px-4 py-3 rounded-xl text-sm" style="background:rgba(225,112,85,0.15);color:var(--accent-danger);">
          <span>⚠</span><span class="flex-1">{{ err }}</span>
          <button (click)="store.loadVelocity(teamId)" class="underline">Retry</button>
        </div>
      }

      @if (store.velocityVm().loading) {
        <div class="grid grid-cols-2 lg:grid-cols-4 gap-4">@for (_ of [1,2,3,4]; track $index){<app-skeleton-loader type="card"/>}</div>
        <div class="grid gap-6">@for (_ of [1,2]; track $index){<app-skeleton-loader type="chart"/>}</div>
      } @else {
        @let vel = store.velocityVm().data;
        @let last = vel[vel.length - 1];

        <div class="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <app-stat-card title="Last Sprint" [value]="last?.completed ?? 0" icon="◇" [unit]="'pts'" [trend]="trendDir()" />
          <app-stat-card title="Planned" [value]="last?.planned ?? 0" icon="◈" [unit]="'pts'" />
          <app-stat-card title="Forecast (Next)" [value]="last?.forecast ?? 0" icon="◇" [unit]="'pts'" />
          <app-stat-card title="Completion Rate" [value]="completionRate()" icon="✓" [unit]="'%'" [status]="completionRate() >= 80 ? 'healthy' : completionRate() >= 60 ? 'warning' : 'critical'" />
        </div>

        <widget-velocity-trend [data]="vel" />

        <app-trend-chart
          [series]="completionSeries()"
          [labels]="labels()"
          title="Completion Rate Trend"
          [height]="260"
        />
      }
    </div>
  `,
  styles: [':host{display:block;min-height:100%;}'],
})
export class TeamVelocityPageComponent implements OnInit {
  private route = inject(ActivatedRoute);
  protected readonly store = inject(TeamsStore);
  protected teamId = '';

  protected trendDir = () => {
    const d = this.store.velocityVm().data;
    if (d.length < 2) return 'flat';
    const last = d[d.length - 1];
    const prev = d[d.length - 2];
    return last.completed > prev.completed ? 'up' : last.completed < prev.completed ? 'down' : 'flat';
  };

  protected completionRate = (): number => {
    const d = this.store.velocityVm().data;
    if (d.length === 0) return 0;
    const last = d[d.length - 1];
    return last.planned > 0 ? Math.round((last.completed / last.planned) * 100) : 0;
  };

  protected completionSeries = (): SeriesConfig[] => {
    const d = this.store.velocityVm().data;
    if (d.length === 0) return [];
    return [{
      name: 'Completion %',
      data: d.map((x) => x.planned > 0 ? Math.round((x.completed / x.planned) * 100) : 0),
      color: '#00B894',
    }];
  };

  protected labels = () => this.store.velocityVm().data.map((x) => x.sprint);

  ngOnInit(): void {
    this.teamId = this.route.snapshot.params['id'] ?? 'team-1';
    this.store.loadVelocity(this.teamId);
  }
}
