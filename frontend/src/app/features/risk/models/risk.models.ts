// ---- Reporting-service models ----

export interface ProjectHealthReport {
  projectId: string;
  projectName: string;
  activeSprints: number;
  sprintSummaries: SprintSummary[];
  riskSummary: RiskSummary;
}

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

export interface SprintReport {
  sprintId: string;
  sprintName: string;
  completionPercentage: number;
  totalTasks: number;
  completedTasks: number;
  overdueTasks: number;
  blockedTasks: number;
  memberWorkload: MemberWorkload[];
  metrics: SprintMetric[];
  riskScore: number;
  riskLevel: string;
}

export interface MemberWorkload {
  memberName: string;
  assignedTasks: number;
  completedTasks: number;
  overdueTasks: number;
  workloadPercentage: number;
}

export interface SprintMetric {
  metricName: string;
  metricValue: number;
}

export interface RiskTrendPoint {
  week: string;
  riskScore: number;
  sprintCount: number;
}

export interface TeamVelocityResponse {
  teamId: string;
  teamName: string;
  members: TeamMemberSummary[];
}

export interface TeamMemberSummary {
  memberName: string;
  assignedTasks: number;
  completedTasks: number;
  overdueTasks: number;
  completionRate: number;
}

// ---- AI gateway models ----

export interface SprintRiskResponse {
  sprintId: string;
  riskScore: number;
  delayProbability: number;
  riskLevel: 'low' | 'medium' | 'high';
  factors: Record<string, number>;
}

export interface BurnoutResponse {
  teamId: string;
  burnoutScore: number;
  burnoutLevel: 'low' | 'medium' | 'high';
  factors: Record<string, number>;
}

export interface Recommendation {
  priority: 'critical' | 'high' | 'medium' | 'low';
  category: string;
  message: string;
}

// ---- Graph model ----

export interface RiskGraphNode {
  id: string;
  name: string;
  type: 'project' | 'sprint' | 'team' | 'task';
  riskLevel: 'low' | 'medium' | 'high';
  riskScore: number;
  itemStyle?: { color: string };
}

export interface RiskGraphLink {
  source: string;
  target: string;
  value?: number;
}

export interface RiskGraph {
  nodes: RiskGraphNode[];
  links: RiskGraphLink[];
}

// ---- Aggregated store models ----

export interface RiskOverviewData {
  totalRisks: number;
  highCount: number;
  mediumCount: number;
  lowCount: number;
  trend: RiskTrendPoint[];
  loading: boolean;
  error: string | null;
}

export interface SprintRiskData {
  report: SprintReport | null;
  prediction: SprintRiskResponse | null;
  loading: boolean;
  error: string | null;
}

export interface ProjectRiskData {
  health: ProjectHealthReport | null;
  teamVelocity: TeamVelocityResponse | null;
  graph: RiskGraph | null;
  loading: boolean;
  error: string | null;
}
