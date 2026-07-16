import { Component, OnInit, inject } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { TeamsStore } from '../../store/teams.store';
import { CapacityBarWidget } from '../../widgets/capacity-bar/capacity-bar.widget';
import { TrendChartComponent } from '@shared/components/trend-chart/trend-chart.component';
import { StatCardComponent } from '@shared/components/stat-card/stat-card.component';

import { SkeletonLoaderComponent } from '@shared/components/skeleton-loader/skeleton-loader.component';
import { SeriesConfig } from '@shared/charts/chart-options';

@Component({
  selector: 'app-team-capacity-page',
  standalone: true,
  imports: [RouterLink, CapacityBarWidget, TrendChartComponent, StatCardComponent, SkeletonLoaderComponent],
  template: `
    <div class="max-w-7xl mx-auto space-y-6">
      <div class="flex items-center gap-3">
        <a routerLink="/teams" class="text-sm" style="color:var(--text-muted);">&larr; All Teams</a>
        <span style="color:var(--text-muted);">/</span>
        <h1 class="text-2xl font-semibold" style="color:var(--text-primary);">Capacity Planning</h1>
      </div>

      @if (store.capacityVm().error; as err) {
        <div class="flex items-center gap-3 px-4 py-3 rounded-xl text-sm" style="background:rgba(225,112,85,0.15);color:var(--accent-danger);">
          <span>⚠</span><span class="flex-1">{{ err }}</span>
          <button (click)="store.loadCapacity(teamId)" class="underline">Retry</button>
        </div>
      }

      @if (store.capacityVm().loading) {
        <div class="grid grid-cols-2 lg:grid-cols-4 gap-4">@for (_ of [1,2,3,4]; track $index){<app-skeleton-loader type="card"/>}</div>
        <div class="grid gap-6">@for (_ of [1,2]; track $index){<app-skeleton-loader type="chart"/>}</div>
      } @else {
        @let cap = store.capacityVm().data;

        <div class="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <app-stat-card title="Total Capacity" [value]="cap?.totalCapacity ?? 0" icon="⚡" [unit]="'%'" />
          <app-stat-card title="Currently Allocated" [value]="cap?.allocated ?? 0" icon="◈" [unit]="'%'" [status]="(cap?.allocated ?? 0) > 80 ? 'critical' : (cap?.allocated ?? 0) > 60 ? 'warning' : 'healthy'" />
          <app-stat-card title="Free Capacity" [value]="((cap?.totalCapacity ?? 100) - (cap?.allocated ?? 0))" icon="◇" [unit]="'%'" />
          <app-stat-card title="Predicted Overload" [value]="cap?.predictedOverload ?? 0" icon="▲" [unit]="'%'" [status]="(cap?.predictedOverload ?? 0) > 80 ? 'critical' : (cap?.predictedOverload ?? 0) > 60 ? 'warning' : 'healthy'" />
        </div>

        <widget-capacity-bar [data]="cap?.sprintAllocations ?? []" />

        <app-trend-chart
          [series]="allocTrendSeries()"
          [labels]="allocLabels()"
          title="Allocation Trend"
          [height]="260"
        />
      }
    </div>
  `,
  styles: [':host{display:block;min-height:100%;}'],
})
export class TeamCapacityPageComponent implements OnInit {
  private route = inject(ActivatedRoute);
  protected readonly store = inject(TeamsStore);
  protected teamId = '';

  protected allocTrendSeries = (): SeriesConfig[] => {
    const a = this.store.capacityVm().data?.sprintAllocations;
    if (!a) return [];
    return [
      { name: 'Allocated', data: a.map((x) => x.allocated), color: '#E17055' },
      { name: 'Available', data: a.map((x) => x.available), color: '#00B894' },
    ];
  };

  protected allocLabels = () => this.store.capacityVm().data?.sprintAllocations?.map((x) => x.sprint) ?? [];

  ngOnInit(): void {
    this.teamId = this.route.snapshot.params['id'] ?? 'team-1';
    this.store.loadCapacity(this.teamId);
  }
}
