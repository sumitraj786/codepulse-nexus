import { Component, OnInit, inject, viewChild, ElementRef, afterNextRender } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { RecommendationsStore } from '../../store/recommendations.store';
import { BadgeComponent } from '@shared/components/badge/badge.component';
import { GaugeChartComponent } from '@shared/components/gauge-chart/gauge-chart.component';
import { SkeletonLoaderComponent } from '@shared/components/skeleton-loader/skeleton-loader.component';
import { ErrorStateComponent } from '@shared/components/error-state/error-state.component';
import * as echarts from 'echarts';
import { buildRadarOptions } from '../../charts/radar-options';
import type { ECharts } from 'echarts';

@Component({
  selector: 'app-recommendations-detail-page',
  standalone: true,
  imports: [RouterLink, CommonModule, BadgeComponent, GaugeChartComponent, SkeletonLoaderComponent, ErrorStateComponent],
  template: `
    <div class="max-w-5xl mx-auto space-y-6">
      <div class="flex items-center gap-3">
        <a routerLink="/recommendations/feed" class="text-sm" style="color:var(--text-muted);">&larr; Feed</a>
        <span style="color:var(--text-muted);">/</span>
        <h1 class="text-xl font-semibold truncate" style="color:var(--text-primary);">Recommendation Detail</h1>
      </div>

      @if (store.detailVm().error; as err) {
        <app-error-state [message]="err" (retry)="store.loadDetail(recId)" />
      }

      @if (store.detailVm().loading) {
        <app-skeleton-loader type="card"/>
        <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">@for (_ of [1,2]; track $index){<app-skeleton-loader type="chart"/>}</div>
        <app-skeleton-loader type="table"/>
      } @else if (store.detailVm().data; as rec) {
        <div class="glass-panel rounded-xl p-6">
          <div class="flex items-start gap-4 mb-6">
            <span class="text-2xl">{{ priorityIcon(rec.priority) }}</span>
            <div class="flex-1">
              <div class="flex items-center gap-3 mb-1">
                <span class="text-xs font-semibold uppercase tracking-wider"
                  [style.color]="priorityColor(rec.priority)">{{ rec.priority }}</span>
                <app-badge [variant]="rec.priority === 'critical' || rec.priority === 'high' ? 'critical' : 'low'" />
                <span class="text-xs px-2 py-0.5 rounded-full"
                  style="background:rgba(255,255,255,0.06);color:var(--text-muted);">{{ rec.category }}</span>
              </div>
              <h2 class="text-xl font-semibold" style="color:var(--text-primary);">{{ rec.title }}</h2>
              <div class="flex items-center gap-4 mt-2 text-xs" style="color:var(--text-muted);">
                <span>Status: <strong style="color:var(--text-secondary);">{{ rec.status }}</strong></span>
                <span>Created: {{ rec.createdAt | date:'mediumDate' }}</span>
                <span>Source: {{ rec.source }}</span>
              </div>
            </div>
          </div>

          <div class="space-y-5">
            <section>
              <h4 class="text-sm font-medium mb-2" style="color:var(--text-secondary);">Description</h4>
              <p class="text-sm leading-relaxed" style="color:var(--text-primary);">{{ rec.description }}</p>
            </section>

            <section>
              <h4 class="text-sm font-medium mb-2" style="color:var(--text-secondary);">AI Reasoning</h4>
              <div class="text-sm leading-relaxed px-4 py-3 rounded-lg"
                style="background:rgba(116,185,255,0.06);color:var(--text-secondary);border-left:3px solid #74B9FF;">
                {{ rec.reasoning }}
              </div>
            </section>

            <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div class="glass-panel rounded-xl p-4">
                <h4 class="text-sm font-medium mb-3" style="color:var(--text-secondary);">Risk Factor Radar</h4>
                <div #radarChart class="w-full" [style.height.px]="260"></div>
              </div>
              <div class="glass-panel rounded-xl p-4">
                <h4 class="text-sm font-medium mb-3" style="color:var(--text-secondary);">Impact Assessment</h4>
                <app-gauge-chart [value]="rec.impactScore" [height]="220" />
                <p class="text-xs mt-3 leading-relaxed" style="color:var(--text-muted);">{{ rec.impactEstimate }}</p>
              </div>
            </div>

            <section>
              <h4 class="text-sm font-medium mb-3" style="color:var(--text-secondary);">Risk Factors</h4>
              <ul class="space-y-2">
                @for (factor of rec.riskFactors; track $index) {
                  <li class="flex items-start gap-3 text-sm px-4 py-2.5 rounded-lg"
                    style="background:rgba(225,112,85,0.06);color:var(--text-secondary);">
                    <span style="color:#E17055;">!</span>
                    <span>{{ factor }}</span>
                  </li>
                }
              </ul>
            </section>

            <section>
              <h4 class="text-sm font-medium mb-3" style="color:var(--text-secondary);">Suggested Actions</h4>
              <ol class="space-y-2 list-decimal list-inside">
                @for (action of rec.suggestedActions; track $index) {
                  <li class="text-sm px-3 py-2 rounded-lg" style="background:rgba(0,184,148,0.06);color:var(--text-secondary);">
                    {{ action }}
                  </li>
                }
              </ol>
            </section>

            @if (rec.tags.length) {
              <section>
                <h4 class="text-sm font-medium mb-2" style="color:var(--text-secondary);">Tags</h4>
                <div class="flex flex-wrap gap-2">
                  @for (tag of rec.tags; track tag) {
                    <span class="text-xs px-2.5 py-1 rounded-full"
                      style="background:rgba(255,255,255,0.06);color:var(--text-muted);">#{{ tag }}</span>
                  }
                </div>
              </section>
            }
          </div>
        </div>
      } @else {
        <div class="flex items-center justify-center h-64 text-sm" style="color:var(--text-muted);">
          Recommendation not found
        </div>
      }
    </div>
  `,
  styles: [':host{display:block;min-height:100%;padding-bottom:2rem;}'],
})
export class RecommendationsDetailPageComponent implements OnInit {
  private route = inject(ActivatedRoute);
  protected readonly store = inject(RecommendationsStore);
  protected recId = '';

  readonly radarChartRef = viewChild<ElementRef<HTMLDivElement>>('radarChart');
  private chart: ECharts | null = null;

  protected priorityIcon(p: string): string {
    return p === 'critical' ? '🔴' : p === 'high' ? '🟡' : p === 'medium' ? '🔵' : '🟢';
  }

  protected priorityColor(p: string): string {
    return p === 'critical' ? '#E17055' : p === 'high' ? '#FDCB6E' : p === 'medium' ? '#74B9FF' : '#00B894';
  }

  constructor() {
    afterNextRender(() => {
      const el = this.radarChartRef()?.nativeElement;
      if (!el) return;
      this.chart = echarts.init(el, undefined, { renderer: 'canvas' });
      const rec = this.store.detailVm().data;
      if (rec) {
        this.chart.setOption(buildRadarOptions(rec.riskFactors, rec.impactScore));
      }
      const ro = new ResizeObserver(() => this.chart?.resize());
      ro.observe(el);
    });
  }

  ngOnInit(): void {
    this.recId = this.route.snapshot.params['id'] ?? '';
    if (this.recId) this.store.loadDetail(this.recId);
  }
}
