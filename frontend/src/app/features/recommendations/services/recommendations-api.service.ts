import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { ApiService } from '@core/services/api.service';
import type {
  Recommendation,
  RecommendationOverview,
} from '../models/recommendations.models';

@Injectable({ providedIn: 'root' })
export class RecommendationsApiService {
  constructor(private api: ApiService) {}

  getOverview(): Observable<RecommendationOverview | null> {
    return this.api.get<RecommendationOverview>('/recommendations/overview').pipe(
      catchError(() => of(this.buildMockOverview())),
    );
  }

  getAll(): Observable<Recommendation[]> {
    return this.api.get<Recommendation[]>('/recommendations').pipe(
      catchError(() => of(this.buildMockRecommendations())),
    );
  }

  getById(id: string): Observable<Recommendation | null> {
    return this.api.get<Recommendation>(`/recommendations/${id}`).pipe(
      catchError(() => {
        const mock = this.buildMockRecommendations().find((r) => r.id === id);
        return of(mock ?? null);
      }),
    );
  }

  getTimeline(): Observable<Recommendation[]> {
    return this.api.get<Recommendation[]>('/recommendations/timeline').pipe(
      catchError(() => of(this.buildMockTimeline())),
    );
  }

  private buildMockOverview(): RecommendationOverview {
    const recs = this.buildMockRecommendations();
    const total = recs.length;
    const criticalCount = recs.filter((r) => r.priority === 'critical').length;
    const highCount = recs.filter((r) => r.priority === 'high').length;
    const mediumCount = recs.filter((r) => r.priority === 'medium').length;
    const lowCount = recs.filter((r) => r.priority === 'low').length;
    const resolved = recs.filter((r) => r.status === 'resolved').length;
    const resolutionRate = total ? Math.round((resolved / total) * 100) : 0;
    const avgImpactScore = recs.length
      ? Math.round(recs.reduce((s, r) => s + r.impactScore, 0) / recs.length)
      : 0;

    const priorityDistribution = [
      { priority: 'critical' as const, count: criticalCount },
      { priority: 'high' as const, count: highCount },
      { priority: 'medium' as const, count: mediumCount },
      { priority: 'low' as const, count: lowCount },
    ];

    const catMap = new Map<string, number>();
    for (const r of recs) catMap.set(r.category, (catMap.get(r.category) ?? 0) + 1);
    const categoryDistribution = Array.from(catMap.entries()).map(([category, count]) => ({
      category,
      count,
    })) as { category: Recommendation['category']; count: number }[];

    const trend: { date: string; count: number; resolved: number }[] = [];
    const now = new Date();
    for (let i = 11; i >= 0; i--) {
      const d = new Date(now);
      d.setDate(d.getDate() - i * 7);
      const dateStr = d.toISOString().slice(0, 10);
      const weekRecs = recs.filter(
        (r) => r.createdAt.slice(0, 10) === dateStr || (r.resolvedAt && r.resolvedAt.slice(0, 10) === dateStr),
      );
      trend.push({
        date: dateStr,
        count: weekRecs.length,
        resolved: weekRecs.filter((r) => r.status === 'resolved').length,
      });
    }

    return { total, criticalCount, highCount, mediumCount, lowCount, resolutionRate, avgImpactScore, priorityDistribution, categoryDistribution, trend };
  }

  private buildMockRecommendations(): Recommendation[] {
    return MOCK_RECOMMENDATIONS;
  }

  private buildMockTimeline(): Recommendation[] {
    const now = Date.now();
    return MOCK_RECOMMENDATIONS.map((r, i) => {
      const weeksAgo = i % 8;
      const createdAt = new Date(now - weeksAgo * 7 * 86400000 - Math.random() * 3 * 86400000).toISOString();
      const resolvedAt = r.status === 'resolved'
        ? new Date(now - (weeksAgo - 1) * 7 * 86400000).toISOString()
        : undefined;
      return { ...r, createdAt, resolvedAt };
    });
  }
}

const MOCK_RECOMMENDATIONS: Recommendation[] = [
  {
    id: 'rec-001', title: 'Sprint velocity drop detected', priority: 'critical', category: 'sprint',
    status: 'pending', impactScore: 85, source: 'ai', tags: ['velocity', 'sprint-24'],
    description: 'Sprint velocity dropped 35% below the 6-sprint rolling average of 48 points.',
    reasoning: 'Analysis of the last 3 sprints shows a consistent decline in story point completion. Team Alpha has carryover averaging 15 points per sprint, indicating scope creep and underestimated tasks. The trend correlates with the mid-sprint onboarding of two new team members.',
    riskFactors: ['Carryover trend exceeds 30% of sprint capacity', 'Two critical path items blocked by external dependency', 'Team composition changed mid-cycle'],
    suggestedActions: ['Reallocate 1 senior dev from maintenance to sprint', 'Split remaining large stories into tasks under 8 points', 'Push non-critical items to next sprint backlog'],
    impactEstimate: 'If unaddressed, project delivery slips by 2 sprints (~$48k cost at current burn rate). Addressing now recovers 60% of lost velocity within one sprint.',
    createdAt: new Date(Date.now() - 2 * 86400000).toISOString(),
    entityId: 'team-alpha', entityType: 'team',
  },
  {
    id: 'rec-002', title: 'Code review bottleneck', priority: 'critical', category: 'process',
    status: 'in-review', impactScore: 78, source: 'ai', tags: ['review', 'bottleneck'],
    description: 'PR review queue exceeds 48-hour threshold with 12 open reviews averaging 52 hours.',
    reasoning: 'Code review wait times have increased 140% over the past two sprints. The bottleneck is concentrated in the backend team where 3 senior reviewers are overloaded. 40% of queued PRs touch critical path services.',
    riskFactors: ['Review wait time exceeds SLA by 2.3x', 'Single reviewer dependency for auth service changes', 'No automated CI checks for style consistency'],
    suggestedActions: ['Enable auto-assign round-robin across all senior devs', 'Add one more reviewer from platform team', 'Enforce 24-hour SLA with missed-SLA auto-escalation'],
    impactEstimate: 'Each day of review delay costs ~3 story points in idle dev time. Resolving bottleneck recovers 15-20 points per sprint.',
    createdAt: new Date(Date.now() - 5 * 86400000).toISOString(),
  },
  {
    id: 'rec-003', title: 'Test coverage regression', priority: 'high', category: 'process',
    status: 'pending', impactScore: 65, source: 'ai', tags: ['testing', 'coverage'],
    description: 'Unit test coverage dropped from 82% to 71% in the last sprint.',
    reasoning: 'The decline is attributed to 4 new feature modules merged without corresponding test suites. The notification service module has only 23% coverage. Historical data shows modules below 60% coverage have 3x higher defect density.',
    riskFactors: ['4 modules now below 60% coverage threshold', 'Notification service at 23% — highest regression risk', 'No automated coverage gate in CI pipeline'],
    suggestedActions: ['Set coverage gate at 70% in CI config', 'Add tests for notification service as sprint-25 commitment', 'Schedule dedicated hardening day every third sprint'],
    impactEstimate: 'Restoring coverage to 80% reduces defect leakage risk by 60% and saves an estimated 8 hours per sprint in regression debugging.',
    createdAt: new Date(Date.now() - 3 * 86400000).toISOString(),
  },
  {
    id: 'rec-004', title: 'API response time degradation', priority: 'high', category: 'performance',
    status: 'resolved', impactScore: 70, source: 'ai', tags: ['api', 'performance', 'p95'],
    description: 'P95 API response time increased from 320ms to 890ms over 48 hours.',
    reasoning: 'The degradation correlates with a 300% increase in `/reports/export` endpoint calls following the new dashboard release. Database query profiling reveals a missing index on `report_requests.created_at` causing sequential scans on a 2M-row table.',
    riskFactors: ['Missing database index on high-traffic query', 'Endpoint handles large payloads without pagination', 'No query timeout configured'],
    suggestedActions: ['Add composite index on (created_at, status)', 'Implement cursor-based pagination for export endpoint', 'Set statement timeout of 5s at DB connection pool level'],
    impactEstimate: 'Index alone restores P95 to under 400ms. Full fix prevents recurrence and reduces DB CPU by 30%.',
    createdAt: new Date(Date.now() - 14 * 86400000).toISOString(),
    resolvedAt: new Date(Date.now() - 10 * 86400000).toISOString(),
  },
  {
    id: 'rec-005', title: 'Sprint capacity overload', priority: 'critical', category: 'sprint',
    status: 'pending', impactScore: 92, source: 'ai', tags: ['capacity', 'sprint-25'],
    description: 'Sprint 25 is at 130% planned capacity with 42 story points committed against a 32-point historical average.',
    reasoning: 'Team committed to 42 points despite a 6-sprint average of 32. The excess is driven by 2 large features (12 and 8 points) that lack clear requirements. Historical completion rate for sprints over 38 points is only 55%.',
    riskFactors: ['Capacity exceeds historical average by 31%', 'Two features have ambiguous acceptance criteria', 'Team is already carrying 8 points from sprint 24'],
    suggestedActions: ['Reduce sprint scope to 34 points max', 'Split feature-X into a 2-sprint delivery plan', 'Schedule requirements clarification workshop before sprint start'],
    impactEstimate: 'Overloaded sprint has 70% probability of missed delivery. Rescoping reduces risk to 25% and preserves team morale.',
    createdAt: new Date(Date.now() - 1 * 86400000).toISOString(),
    entityId: 'sprint-25', entityType: 'sprint',
  },
  {
    id: 'rec-006', title: 'Dependency upgrade vulnerability', priority: 'critical', category: 'security',
    status: 'dismissed', impactScore: 95, source: 'ai', tags: ['security', 'dependency'],
    description: 'Critical CVE-2026-0123 in jackson-databind 2.13.x requires urgent upgrade.',
    reasoning: 'Dependency scan detected CVE-2026-0123 with CVSS 9.8 affecting all services using jackson-databind <2.15. The exploit allows remote code execution via crafted JSON payloads. 3 of 4 microservices are affected.',
    riskFactors: ['Publicly exploitable RCE vulnerability', '3 of 4 services directly affected', 'No WAF rule currently mitigating this CVE'],
    suggestedActions: ['Upgrade jackson-databind to 2.15.2 across all services', 'Run full regression test suite after upgrade', 'Add SAST scanning to pre-merge pipeline'],
    impactEstimate: 'Unpatched vulnerability exposes production data to remote compromise. Upgrade takes 1-2 dev-days and eliminates the risk entirely.',
    createdAt: new Date(Date.now() - 30 * 86400000).toISOString(),
    resolvedAt: new Date(Date.now() - 28 * 86400000).toISOString(),
  },
  {
    id: 'rec-007', title: 'Team burnout risk escalation', priority: 'high', category: 'team',
    status: 'pending', impactScore: 72, source: 'ai', tags: ['burnout', 'team-alpha'],
    description: 'Three team members in Team Alpha show burnout scores above 75 for consecutive sprints.',
    reasoning: 'Workload analysis shows 2 developers have worked on 6 consecutive sprints without rotation. Their individual velocity has declined 22% while hours logged remain constant. The pattern matches pre-burnout indicators from historical HR data.',
    riskFactors: ['No role rotation for 3 members in 12+ weeks', 'Individual velocity decline with flat hours indicates presenteeism', 'Team idle time below 5% threshold'],
    suggestedActions: ['Rotrate 2 team members to lower-complexity tasks next sprint', 'Enforce one no-meeting afternoon per week', 'Schedule 1:1 check-ins focused on workload balance'],
    impactEstimate: 'Proactive rotation reduces burnout probability by 65%. Unchecked, burnout leads to 2-3 week productivity loss per affected member.',
    createdAt: new Date(Date.now() - 4 * 86400000).toISOString(),
    entityId: 'team-alpha', entityType: 'team',
  },
  {
    id: 'rec-008', title: 'Architecture debt in auth service', priority: 'medium', category: 'architecture',
    status: 'pending', impactScore: 45, source: 'rule', tags: ['auth', 'technical-debt'],
    description: 'Auth service uses synchronous REST for inter-service token validation — violates design guidelines.',
    reasoning: 'The auth service validates tokens via REST calls to the user service on every request, creating a synchronous dependency chain. The guideline specifies async event-driven validation. This pattern contributed to 2 production incidents last quarter.',
    riskFactors: ['Synchronous call chain creates cascading failure risk', 'Violates published architecture guideline ADR-004', 'Contributed to 2 P2 incidents in Q1'],
    suggestedActions: ['Implement token introspection cache with 5-min TTL', 'Migrate to event-driven validation via RabbitMQ', 'Add circuit breaker to existing REST path as interim fix'],
    impactEstimate: 'Refactoring removes a known single point of failure and aligns with target architecture. Estimated 5-8 dev days for full migration.',
    createdAt: new Date(Date.now() - 7 * 86400000).toISOString(),
  },
  {
    id: 'rec-009', title: 'Monitoring gap in reporting service', priority: 'medium', category: 'architecture',
    status: 'in-review', impactScore: 38, source: 'manual', tags: ['monitoring', 'reporting'],
    description: 'Report export service lacks metrics for SLO tracking.',
    reasoning: 'The export service handles 12k requests/day but has zero custom metrics. Incident response time for export-related issues averages 45 minutes vs 12 minutes for monitored services. No dashboard exists for export throughput or error rates.',
    riskFactors: ['No SLO metrics = blind to degradation until user-reported', '45-min MTTR for unmonitored service vs 12-min for monitored'],
    suggestedActions: ['Add micrometer metrics for export requests, latency, errors', 'Create Grafana dashboard with export SLO panel', 'Set P1 alert if error rate exceeds 1% over 5 minutes'],
    impactEstimate: 'Adding monitoring reduces MTTR by 70% and enables proactive alerting before users are impacted.',
    createdAt: new Date(Date.now() - 9 * 86400000).toISOString(),
  },
  {
    id: 'rec-010', title: 'Story point estimation drift', priority: 'low', category: 'process',
    status: 'resolved', impactScore: 22, source: 'ai', tags: ['estimation', 'sprint'],
    description: 'Actual effort vs estimated points has drifted to 1.4x over 4 sprints.',
    reasoning: 'The estimation-to-actual ratio has increased from 1.1x to 1.4x, indicating systematic underestimation. Root cause analysis points to story points being assigned before requirement refinement. Three of the last 4 sprints had stories added mid-sprint.',
    riskFactors: ['Systematic underestimation pattern across all teams', 'Stories added mid-sprint bypass estimation process'],
    suggestedActions: ['Reinforce no mid-sprint additions policy', 'Train team on reference story anchoring technique', 'Add estimation review step in sprint planning'],
    impactEstimate: 'Correcting drift to 1.1x recovers ~3 points per sprint in predictable delivery capacity.',
    createdAt: new Date(Date.now() - 20 * 86400000).toISOString(),
    resolvedAt: new Date(Date.now() - 16 * 86400000).toISOString(),
  },
  {
    id: 'rec-011', title: 'Cross-service timeout inconsistency', priority: 'medium', category: 'architecture',
    status: 'pending', impactScore: 52, source: 'ai', tags: ['timeout', 'resilience'],
    description: 'Four microservices define different timeout values for the same inter-service call.',
    reasoning: 'The `get-user-profile` call is configured with timeouts ranging from 500ms to 5s across services. This inconsistency caused a cascading timeout failure during a recent DB latency event. Standardizing at 2s with retry would prevent recurrence.',
    riskFactors: ['Timeout mismatch creates unpredictable failure modes', 'No centralized timeout configuration', 'Two services lack circuit breakers entirely'],
    suggestedActions: ['Standardize user-profile timeout at 2s via shared config', 'Add resilience4j circuit breaker to gateway and reporting services', 'Document timeout matrix in ADR-007'],
    impactEstimate: 'Standardization eliminates a known failure pattern and reduces incident resolution time by 30%.',
    createdAt: new Date(Date.now() - 6 * 86400000).toISOString(),
  },
  {
    id: 'rec-012', title: 'Environment parity gap', priority: 'low', category: 'process',
    status: 'dismissed', impactScore: 18, source: 'manual', tags: ['environment', 'devops'],
    description: 'Staging environment runs 2 versions behind production for 3 services.',
    reasoning: 'Version audit reveals auth-service, notification-service, and gateway are on older releases in staging, invalidating pre-production testing. Root cause is manual deployment process bypassed for urgent production fixes.',
    riskFactors: ['Staging not representative of production', 'Hotfix process bypasses staging deployment'],
    suggestedActions: ['Enforce pipeline gate requiring staging deploy before production', 'Automate environment reconciliation check in CI', 'Retire manual hotfix path — use feature flags for emergency changes'],
    impactEstimate: 'Closing parity gap ensures staging catches regressions before production, reducing P1 incident risk by 40%.',
    createdAt: new Date(Date.now() - 25 * 86400000).toISOString(),
    resolvedAt: new Date(Date.now() - 22 * 86400000).toISOString(),
  },
  {
    id: 'rec-013', title: 'Database connection pool exhaustion risk', priority: 'high', category: 'performance',
    status: 'pending', impactScore: 68, source: 'ai', tags: ['database', 'connection-pool'],
    description: 'Primary DB connection pool reached 85% utilization during peak hours.',
    reasoning: 'Connection pool analysis shows leaked connections from the reporting service under load. The pool max is 50 connections and sustained usage hit 43 during peak. Connection leak detection was disabled in the last deployment.',
    riskFactors: ['Connection leak in reporting service queries', 'Leak detection disabled since deploy v2.4.1', 'No connection timeout on idle connections'],
    suggestedActions: ['Re-enable leak detection in HikariCP config', 'Increase pool max to 75 as temporary buffer', 'Add connection timeout of 30s for idle connections'],
    impactEstimate: 'Addressing leak prevents pool exhaustion which would cause 5-10 minute service outage. Cost: ~2 hours for config changes and validation.',
    createdAt: new Date(Date.now() - 2 * 86400000).toISOString(),
  },
  {
    id: 'rec-014', title: 'UI bundle size regression', priority: 'low', category: 'performance',
    status: 'resolved', impactScore: 25, source: 'ai', tags: ['frontend', 'bundle'],
    description: 'Main bundle grew from 180KB to 310KB (gzip) in the last release.',
    reasoning: 'Bundle analysis flags `moment.js` (220KB parsed) as the primary contributor, introduced by the reports chart component. The library is used for date formatting which can be replaced with native Intl API.',
    riskFactors: ['Moment.js adds 220KB to bundle — 70% of increase', 'No bundle size CI check to catch regressions'],
    suggestedActions: ['Replace moment.js with native Date/Intl API', 'Add `bundlesize` check to CI pipeline with 200KB limit', 'Run lighthouse audit in deployment pipeline'],
    impactEstimate: 'Replacing moment.js saves 220KB (gzip: ~65KB), improving LCP by ~400ms on slow connections.',
    createdAt: new Date(Date.now() - 18 * 86400000).toISOString(),
    resolvedAt: new Date(Date.now() - 15 * 86400000).toISOString(),
  },
  {
    id: 'rec-015', title: 'Team knowledge silo in reporting module', priority: 'medium', category: 'team',
    status: 'pending', impactScore: 42, source: 'manual', tags: ['knowledge', 'bus-factor'],
    description: 'Only 1 developer has production expertise in the report generation engine.',
    reasoning: 'The reporting module has a bus factor of 1 — the original author is the only team member who has deployed and debugged it in production. The module handles 12k requests/day and has no comprehensive runbook.',
    riskFactors: ['Bus factor of 1 on critical path service', 'No runbook for common failure modes', 'Module handles $featured customer reports'],
    suggestedActions: ['Schedule pair programming rotation on report engine', 'Document deployment and debugging runbook', 'Add integration test coverage for top 5 failure scenarios'],
    impactEstimate: 'Cross-training 2 additional developers reduces bus factor risk from critical to moderate and cost is 3-4 pair-programming sessions.',
    createdAt: new Date(Date.now() - 8 * 86400000).toISOString(),
    entityId: 'team-alpha', entityType: 'team',
  },
];
