import { Component, OnInit, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TeamsStore } from '../../store/teams.store';
import { StatCardComponent } from '@shared/components/stat-card/stat-card.component';
import { BadgeComponent } from '@shared/components/badge/badge.component';
import { SkeletonLoaderComponent } from '@shared/components/skeleton-loader/skeleton-loader.component';

@Component({
  selector: 'app-team-list-page',
  standalone: true,
  imports: [RouterLink, StatCardComponent, BadgeComponent, SkeletonLoaderComponent],
  template: `
    <div class="max-w-7xl mx-auto space-y-6">
      <div>
        <h1 class="text-2xl font-semibold" style="color: var(--text-primary);">Engineering Teams</h1>
        <p class="text-sm mt-1" style="color: var(--text-muted);">Performance, workload, burnout, and delivery capacity at a glance</p>
      </div>

      @if (store.overviewVm().error; as err) {
        <div class="flex items-center gap-3 px-4 py-3 rounded-xl text-sm" style="background:rgba(225,112,85,0.15);color:var(--accent-danger);">
          <span>⚠</span><span class="flex-1">{{ err }}</span>
          <button (click)="store.loadTeams()" class="underline">Retry</button>
        </div>
      }

      @if (store.overviewVm().loading) {
        <div class="grid grid-cols-2 lg:grid-cols-4 gap-4">@for (_ of [1,2,3,4]; track $index){<app-skeleton-loader type="card"/>}</div>
        <div class="grid gap-4">@for (_ of [1,2]; track $index){<app-skeleton-loader type="card"/>}</div>
      } @else {
        <div class="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <app-stat-card title="Total Teams" [value]="store.overviewVm().totalTeams" icon="◈" />
          <app-stat-card title="Active Developers" [value]="store.overviewVm().totalDevelopers" icon="◉" />
          <app-stat-card title="Avg Burnout" [value]="store.overviewVm().avgBurnout" icon="△" [unit]="'%'" [status]="store.overviewVm().avgBurnout > 60 ? 'critical' : store.overviewVm().avgBurnout > 40 ? 'warning' : 'healthy'" />
          <app-stat-card title="Avg Velocity" [value]="store.overviewVm().avgVelocity" icon="◇" [unit]="'pts'" />
        </div>

        <div class="grid gap-4">
          @for (team of store.overviewVm().teams; track team.id) {
            <a [routerLink]="['/teams', team.id]"
              class="glass-card p-4 flex items-center justify-between transition-all duration-200"
              style="hover:background:var(--bg-hover);">
              <div class="flex items-center gap-4">
                <div class="w-10 h-10 rounded-xl flex items-center justify-center text-sm font-bold" style="background:var(--accent-primary);color:white;">{{ team.name.charAt(0) }}</div>
                <div>
                  <div class="font-medium" style="color:var(--text-primary);">{{ team.name }}</div>
                  <div class="text-xs mt-0.5" style="color:var(--text-muted);">{{ team.memberCount }} members · {{ team.velocity }} pts/sprint</div>
                </div>
              </div>
              <div class="flex items-center gap-4">
                <div class="text-right">
                  <div class="text-xs" style="color:var(--text-muted);">Completion</div>
                  <div class="text-sm font-mono" style="color:var(--text-primary);">{{ team.completionRate }}%</div>
                </div>
                <app-badge [variant]="team.riskLevel" [label]="team.riskLevel" />
                <span class="text-lg" style="color:var(--text-muted);">→</span>
              </div>
            </a>
          }
        </div>
      }
    </div>
  `,
  styles: [':host{display:block;min-height:100%;}'],
})
export class TeamListPageComponent implements OnInit {
  protected readonly store = inject(TeamsStore);
  ngOnInit(): void { this.store.loadTeams(); }
}
