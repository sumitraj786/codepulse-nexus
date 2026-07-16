export type Priority = 'critical' | 'high' | 'medium' | 'low';
export type Category = 'sprint' | 'team' | 'process' | 'architecture' | 'security' | 'performance';
export type RecommendationStatus = 'pending' | 'in-review' | 'resolved' | 'dismissed';

export interface Recommendation {
  id: string;
  title: string;
  description: string;
  reasoning: string;
  priority: Priority;
  category: Category;
  status: RecommendationStatus;
  riskFactors: string[];
  suggestedActions: string[];
  impactEstimate: string;
  impactScore: number;
  createdAt: string;
  resolvedAt?: string;
  entityId?: string;
  entityType?: string;
  tags: string[];
  source: 'ai' | 'rule' | 'manual';
}

export interface RecommendationOverview {
  total: number;
  criticalCount: number;
  highCount: number;
  mediumCount: number;
  lowCount: number;
  resolutionRate: number;
  avgImpactScore: number;
  priorityDistribution: { priority: Priority; count: number }[];
  categoryDistribution: { category: Category; count: number }[];
  trend: { date: string; count: number; resolved: number }[];
}

export interface RecommendationFilters {
  search: string;
  priorities: Priority[];
  categories: Category[];
  statuses: RecommendationStatus[];
  sortBy: 'createdAt' | 'priority' | 'impactScore';
  sortDir: 'asc' | 'desc';
}

export interface RecommendationOverviewVm {
  data: RecommendationOverview | null;
  loading: boolean;
  error: string | null;
}

export interface RecommendationFeedVm {
  data: Recommendation[];
  loading: boolean;
  error: string | null;
}

export interface RecommendationDetailVm {
  data: Recommendation | null;
  loading: boolean;
  error: string | null;
}

export interface RecommendationTimelineVm {
  data: Recommendation[];
  weekBuckets: TimelineWeekBucket[];
  totalResolved: number;
  totalPending: number;
  loading: boolean;
  error: string | null;
}

export interface TimelineWeekBucket {
  week: string;
  created: number;
  resolved: number;
  weekStart: string;
}
