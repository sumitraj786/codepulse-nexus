import { Component, OnInit, inject } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { TeamsStore } from '../../store/teams.store';
import { BurnoutHeatmapWidget } from '../../widgets/burnout-heatmap/burnout-heatmap.widget';
import { MemberTableWidget } from '../../widgets/member-table/member-table.widget';
import { StatCardComponent } from '@shared/components/stat-card/stat-card.component';
import { SkeletonLoaderComponent } from '@shared/components/skeleton-loader/skeleton-loader.component';

@Component({
  selector: 'app-team-burnout-page',
  standalone: true,
  imports: [RouterLink, BurnoutHeatmapWidget, MemberTableWidget, StatCardComponent, SkeletonLoaderComponent],
  template: `
    <div class="max-w-7xl mx-auto space-y-6">
      <div class="flex items-center gap-3">
        <a routerLink="/teams" class="text-sm" style="color:var(--text-muted);">&larr; All Teams</a>
        <span style="color:var(--text-muted);">/</span>
        <h1 class="text-2xl font-semibold" style="color:var(--text-primary);">Burnout Analytics</h1>
      </div>

      @if (store.burnoutVm().error; as err) {
        <div class="flex items-center gap-3 px-4 py-3 rounded-xl text-sm" style="background:rgba(225,112,85,0.15);color:var(--accent-danger);">
          <span>⚠</span><span class="flex-1">{{ err }}</span>
          <button (click)="store.loadBurnout(teamId)" class="underline">Retry</button>
        </div>
      }

      @if (store.burnoutVm().loading) {
        <div class="grid grid-cols-2 lg:grid-cols-4 gap-4">@for (_ of [1,2,3,4]; track $index){<app-skeleton-loader type="card"/>}</div>
        <div class="grid grid-cols-1 gap-6">@for (_ of [1,2]; track $index){<app-skeleton-loader type="chart"/>}</div>
      } @else {
        <div class="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <app-stat-card title="Avg Burnout" [value]="avgBurnout" icon="△" [unit]="'%'" [status]="avgBurnout > 60 ? 'critical' : avgBurnout > 40 ? 'warning' : 'healthy'" />
          <app-stat-card title="At Risk (High)" [value]="highCount" icon="▲" [status]="highCount > 0 ? 'critical' : 'healthy'" />
          <app-stat-card title="At Risk (Medium)" [value]="medCount" icon="■" [status]="medCount > 0 ? 'warning' : 'healthy'" />
          <app-stat-card title="At Risk (Low)" [value]="lowCount" icon="●" [status]="'healthy'" />
        </div>

        <widget-burnout-heatmap [matrix]="store.burnoutVm().burnoutMatrix" [weekLabels]="store.burnoutVm().weekLabels" />
        <widget-member-table [members]="store.burnoutVm().members" />
      }
    </div>
  `,
  styles: [':host{display:block;min-height:100%;}'],
})
export class TeamBurnoutPageComponent implements OnInit {
  private route = inject(ActivatedRoute);
  protected readonly store = inject(TeamsStore);
  protected teamId = '';

  protected get avgBurnout(): number {
    const m = this.store.burnoutVm().members;
    return m.length ? Math.round(m.reduce((s, x) => s + x.burnoutScore, 0) / m.length) : 0;
  }
  protected get highCount(): number { return this.store.burnoutVm().members.filter((m) => m.burnoutLevel === 'high').length; }
  protected get medCount(): number { return this.store.burnoutVm().members.filter((m) => m.burnoutLevel === 'medium').length; }
  protected get lowCount(): number { return this.store.burnoutVm().members.filter((m) => m.burnoutLevel === 'low').length; }

  ngOnInit(): void {
    this.teamId = this.route.snapshot.params['id'] ?? 'team-1';
    this.store.loadBurnout(this.teamId);
  }
}
