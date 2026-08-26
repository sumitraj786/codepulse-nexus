// ---- reporting-service responses ----

export interface SprintSummary {
  sprintId: string;
  sprintName: string;
  totalTasks: number;
  completedTasks: number;
  overdueTasks: number;
  blockedTasks: number;
  completionPercentage: number;
}

export interface RiskSummary {
  riskScore: number;
  riskLevel: 'low' | 'medium' | 'high';
  riskTrend: 'improving' | 'stable' | 'degrading';
  delayProbability: number;
}

export interface ProjectHealthReport {
  projectId: string;
  projectName: string;
  activeSprints: number;
  sprintSummaries: SprintSummary[];
  riskSummary: RiskSummary;
}

export interface RiskTrendPoint {
  week: string;
  riskScore: number;
  sprintCount: number;
}

// ---- ai-gateway responses ----

export interface Recommendation {
  priority: 'critical' | 'high' | 'medium' | 'low';
  category: string;
  message: string;
  actionUrl?: string;
}

export interface RecommendationList {
  entityType: string;
  entityId: string;
  recommendations: Recommendation[];
}

export interface RiskPrediction {
  riskScore: number;
  delayProbability: number;
  riskLevel: 'low' | 'medium' | 'high';
}

export interface BurnoutPrediction {
  burnoutScore: number;
  burnoutLevel: 'low' | 'medium' | 'high';
}

// ---- aggregated dashboard state ----

export interface DashboardData {
  healthReport: ProjectHealthReport | null;
  riskTrend: RiskTrendPoint[];
  recommendations: Recommendation[];
  burnoutMatrix: number[][];
  burnoutLabels: { x: string[]; y: string[] };
  loading: boolean;
  error: string | null;
}
