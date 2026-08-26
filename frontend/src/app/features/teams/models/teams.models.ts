export interface TeamSummary {
  id: string;
  name: string;
  memberCount: number;
  velocity: number;
  burnoutAvg: number;
  completionRate: number;
  riskLevel: 'low' | 'medium' | 'high';
}

export interface TeamDetail {
  id: string;
  name: string;
  members: MemberDetail[];
  healthScore: number;
  sprintCapacity: number;
  activeSprints: number;
  velocityTrend: number[];
  workloadDistribution: { name: string; value: number }[];
}

export interface MemberDetail {
  id: string;
  name: string;
  role: string;
  burnoutScore: number;
  burnoutLevel: 'low' | 'medium' | 'high';
  workloadPercentage: number;
  activeTasks: number;
  overdueTasks: number;
  completedTasks: number;
  velocity: number;
}

export interface BurnoutHeatmapRow {
  memberName: string;
  scores: number[];
}

export interface CapacityData {
  teamId: string;
  totalCapacity: number;
  allocated: number;
  predictedOverload: number;
  sprintAllocations: { sprint: string; allocated: number; available: number }[];
}

export interface VelocityData {
  sprint: string;
  planned: number;
  completed: number;
  forecast: number;
}

// aggregated
export interface TeamOverviewVm {
  teams: TeamSummary[];
  totalTeams: number;
  totalDevelopers: number;
  avgBurnout: number;
  avgVelocity: number;
  loading: boolean;
  error: string | null;
}

export interface TeamDetailVm {
  detail: TeamDetail | null;
  burnoutMatrix: BurnoutHeatmapRow[];
  weekLabels: string[];
  loading: boolean;
  error: string | null;
}

export interface TeamBurnoutVm {
  members: MemberDetail[];
  burnoutMatrix: BurnoutHeatmapRow[];
  weekLabels: string[];
  loading: boolean;
  error: string | null;
}

export interface TeamVelocityVm {
  data: VelocityData[];
  loading: boolean;
  error: string | null;
}

export interface TeamCapacityVm {
  data: CapacityData | null;
  loading: boolean;
  error: string | null;
}
