import { NgModule } from '@angular/core';
import { StatCardComponent } from './components/stat-card/stat-card.component';
import { GaugeChartComponent } from './components/gauge-chart/gauge-chart.component';
import { TrendChartComponent } from './components/trend-chart/trend-chart.component';
import { HeatmapChartComponent } from './components/heatmap-chart/heatmap-chart.component';
import { RadarChartComponent } from './components/radar-chart/radar-chart.component';
import { BadgeComponent } from './components/badge/badge.component';
import { SkeletonLoaderComponent } from './components/skeleton-loader/skeleton-loader.component';
import { EmptyStateComponent } from './components/empty-state/empty-state.component';
import { ErrorStateComponent } from './components/error-state/error-state.component';

const shared = [
  StatCardComponent,
  GaugeChartComponent,
  TrendChartComponent,
  HeatmapChartComponent,
  RadarChartComponent,
  BadgeComponent,
  SkeletonLoaderComponent,
  EmptyStateComponent,
  ErrorStateComponent,
];

@NgModule({
  imports: shared,
  exports: shared,
})
export class SharedModule {}
