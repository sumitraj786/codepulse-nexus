import { Component, OnInit, inject } from '@angular/core';
import { DashboardStore } from '../../store/dashboard.store';
import { RiskPulseWidget } from '../../widgets/risk-pulse/risk-pulse.widget';
import { DeliveryGaugeWidget } from '../../widgets/delivery-gauge/delivery-gauge.widget';
import { SprintSummaryWidget } from '../../widgets/sprint-summary/sprint-summary.widget';
import { HealthTrendWidget } from '../../widgets/health-trend/health-trend.widget';
import { BurnoutHeatmapWidget } from '../../widgets/burnout-heatmap/burnout-heatmap.widget';
import { AiFeedWidget } from '../../widgets/ai-feed/ai-feed.widget';
import { SkeletonLoaderComponent } from '@shared/components/skeleton-loader/skeleton-loader.component';

@Component({
  selector: 'app-dashboard-page',
  standalone: true,
  imports: [
    RiskPulseWidget,
    DeliveryGaugeWidget,
    SprintSummaryWidget,
    HealthTrendWidget,
    BurnoutHeatmapWidget,
    AiFeedWidget,
    SkeletonLoaderComponent,
  ],
  template: `
    <div class="dashboard-page max-w-7xl mx-auto space-y-6">
      <!-- Page header -->
      <div class="flex items-center justify-between">
        <div>
          <h1 class="text-2xl font-semibold" style="color: var(--text-primary);">Command Center</h1>
          <p class="text-sm mt-1" style="color: var(--text-muted);">AI-powered delivery risk overview</p>
        </div>
        <button
          (click)="store.load()"
          class="px-4 py-2 rounded-lg text-sm font-medium transition-opacity"
          style="background: var(--accent-primary); color: white;"
          [disabled]="store.vm().loading"
        >
          {{ store.vm().loading ? 'Refreshing…' : 'Refresh' }}
        </button>
      </div>

      <!-- Error banner -->
      @if (store.vm().error; as err) {
        <div
          class="flex items-center gap-3 px-4 py-3 rounded-xl text-sm"
          style="background: rgba(225,112,85,0.15); color: var(--accent-danger); border: 1px solid rgba(225,112,85,0.3);"
        >
          <span>⚠</span>
          <span class="flex-1">{{ err }}</span>
          <button (click)="store.load()" class="underline font-medium">Retry</button>
        </div>
      }

      <!-- Hero row: Risk Pulse + Delivery Gauge + Sprint Summary -->
      <div
        class="grid gap-6"
        [class]="store.vm().loading ? 'grid-cols-1 md:grid-cols-3' : 'grid-cols-1 md:grid-cols-3'"
      >
        @if (store.vm().loading) {
          <app-skeleton-loader type="card" />
          <app-skeleton-loader type="chart" />
          <app-skeleton-loader type="card" />
        } @else {
          <widget-risk-pulse
            [low]="store.riskDistribution().low"
            [medium]="store.riskDistribution().medium"
            [high]="store.riskDistribution().high"
          />
          <widget-delivery-gauge
            [score]="store.deliveryScore()"
            [level]="store.riskLevel()"
          />
          <widget-sprint-summary
            [activeSprints]="store.activeSprintCount()"
            [overdue]="store.totalOverdue()"
            [blocked]="store.totalBlocked()"
          />
        }
      </div>

      <!-- Analytics row: Trend + Heatmap -->
      <div class="grid gap-6 grid-cols-1 lg:grid-cols-2">
        @if (store.vm().loading) {
          <app-skeleton-loader type="chart" />
          <app-skeleton-loader type="chart" />
        } @else {
          <widget-health-trend
            [data]="store.vm().riskTrend"
            [loading]="store.vm().loading"
          />
          <widget-burnout-heatmap
            [matrix]="store.vm().burnoutMatrix"
            [xLabels]="store.vm().burnoutLabels.x"
            [yLabels]="store.vm().burnoutLabels.y"
            [loading]="store.vm().loading"
          />
        }
      </div>

      <!-- Full-width: AI Recommendation Feed -->
      <div class="grid grid-cols-1">
        @if (store.vm().loading) {
          <app-skeleton-loader type="card" />
        } @else {
          <widget-ai-feed [items]="store.vm().recommendations" />
        }
      </div>
    </div>
  `,
  styles: [`
    :host { display: block; min-height: 100%; }
  `],
})
export class DashboardPageComponent implements OnInit {
  protected readonly store = inject(DashboardStore);

  ngOnInit(): void {
    this.store.load();
  }
}
