export interface StatCardData {
  title: string;
  value: number | string;
  icon?: string;
  trend?: 'up' | 'down' | 'flat';
  status?: 'healthy' | 'warning' | 'critical';
  subtitle?: string;
  loading?: boolean;
  error?: boolean;
}

export interface RiskThreshold {
  low: number;
  medium: number;
  high: number;
}

export interface GaugeConfig {
  min?: number;
  max?: number;
  riskLevel?: 'low' | 'medium' | 'high';
  thresholds?: RiskThreshold;
}

export interface SeriesConfig {
  name: string;
  data: number[];
  color?: string;
  type?: 'line' | 'bar';
}

export interface TrendConfig {
  series: SeriesConfig[];
  labels: string[];
  height?: number;
}

export interface HeatmapCell {
  value: number;
  label?: string;
}

export interface HeatmapConfig {
  matrixData: number[][];
  xLabels: string[];
  yLabels: string[];
}

export interface RadarIndicator {
  name: string;
  max: number;
}

export interface RadarConfig {
  indicators: RadarIndicator[];
  values: number[];
}

export type BadgeVariant = 'low' | 'medium' | 'high' | 'critical';
export type SkeletonType = 'card' | 'chart' | 'table' | 'text';

export interface EmptyStateConfig {
  icon?: string;
  title: string;
  message: string;
  actionLabel?: string;
}

export interface ErrorStateConfig {
  message?: string;
  retryLabel?: string;
}
