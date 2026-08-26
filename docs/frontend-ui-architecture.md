# CodePulse Nexus — Frontend UI Architecture Plan

## 1. Information Architecture

### Navigation Structure

```
Dashboard                     ← AI Command Center (default)
├── /dashboard                ← Aggregated AI risk overview

Delivery Intelligence         ← Core risk module
├── /risk/sprint/:id          ← Sprint Health Analytics
├── /risk/project/:id         ← Project risk breakdown
├── /risk/overview            ← Delivery Risk Center (full-page heatmap grid)

Teams
├── /teams                    ← Team list + velocity cards
├── /teams/:id/burnout        ← Team Burnout Analytics
├── /teams/:id/velocity       ← Engineering Velocity Analytics

Recommendations
├── /recommendations          ← AI Recommendation Center (full list + filters)
├── /recommendations/:id      ← Single recommendation detail + context

Reports
├── /reports/project/:id      ← Project report (PDF/CSV export trigger)
├── /reports/sprint/:id       ← Sprint report

Settings
├── /settings                 ← User preferences, theme toggle, API keys
```

### Module Map (lazy-loaded)

```
AppModule
├── CoreModule               ← Singleton: auth interceptor, global nav, layout
├── SharedModule             ← Reusable: cards, gauges, dialogs, pipes, directives
├── Feature Modules (lazy)
│   ├── DashboardModule
│   ├── RiskModule
│   │   ├── SprintRiskComponent
│   │   ├── ProjectRiskComponent
│   │   └── RiskOverviewComponent
│   ├── TeamsModule
│   │   ├── TeamListComponent
│   │   ├── TeamBurnoutComponent
│   │   └── TeamVelocityComponent
│   ├── RecommendationsModule
│   ├── ReportsModule
│   └── SettingsModule
```

---

## 2. Layout Architecture

### Sidebar (collapsible, ~64px collapsed / 240px expanded)

```
[Logo / Brand Mark]
─────────────────────
  ◆ AI Command Center
  ◆ Delivery Risk       ← grouped under "Intelligence"
  ◆ Teams               ← grouped under "People"
  ◆ Recommendations
  ◆ Reports
  ◆ Settings
─────────────────────
  [AI pulse indicator]  ← subtle pulsing dot when predictions are live
```

- **Collapsed state**: icon-only, tooltip on hover
- **Expanded state**: icon + label, active route highlighted with glow
- **Bottom section**: theme toggle (dark/light), user avatar + role

### Topbar (sticky, 56px)

```
[☰ hamburger]  [Breadcrumb]                              [Search ⌘K]  [🔔 notification bell]  [avatar]
```

- **Global search**: command palette (⌘K) — searches teams, sprints, recommendations
- **Notification bell**: badge count, dropdown of last 5 alerts
- **Breadcrumb**: auto-generated from route tree

### Dashboard Layout (main canvas)

```
┌─────────────────────────────────────────────────┐
│  Sidebar  │  Topbar                              │
│           ├──────────────────────────────────────┤
│  (64/240) │  Main Content                        │
│           │  ┌─────┬─────┬──────┐                │
│           │  │  A  │  B  │  C   │  3-card row    │
│           │  ├─────┴──┬──┴──────┤                │
│           │  │    D    │    E    │  2-card wide   │
│           │  ├────────┴─────────┤                │
│           │  │        F         │  full-width     │
│           └──────────────────────────────────────┘
```

- **Responsive breakpoints**:
  - ≥1280px: 3-column grid for cards
  - ≥768px: 2-column grid
  - <768px: single-column, sidebar becomes bottom nav bar with 5 icons

---

## 3. Design System

### Color Palette (Dark-Theme First)

| Token | Hex | Usage |
|-------|-----|-------|
| `--color-bg-primary` | `#0A0A0F` | Main background |
| `--color-bg-secondary` | `#12121A` | Card/surface background |
| `--color-bg-tertiary` | `#1A1A2E` | Elevated surfaces, modals |
| `--color-surface-hover` | `#22223A` | Hover state |
| `--color-border` | `#2A2A4A` | Subtle borders |
| `--color-accent-primary` | `#6C5CE7` | Primary actions, active nav |
| `--color-accent-secondary` | `#00D2D3` | Secondary accent, AI highlights |
| `--color-accent-warning` | `#FDCB6E` | Medium risk, warnings |
| `--color-accent-danger` | `#E17055` | High risk, critical alerts |
| `--color-accent-success` | `#00B894` | Low risk, healthy metrics |
| `--color-text-primary` | `#F0F0F5` | Primary text |
| `--color-text-secondary` | `#8888A0` | Secondary text |
| `--color-text-muted` | `#555570` | Disabled/placeholder |
| `--color-glow-primary` | `rgba(108,92,231,0.3)` | Box-shadow glow |

**Gradient for hero/splash cards:**

```css
background: linear-gradient(135deg, #6C5CE7 0%, #00D2D3 50%, #00B894 100%);
```

### Typography

| Element | Font | Weight | Size | Letter-spacing |
|---------|------|--------|------|----------------|
| Display | Inter | 700 | 48px | -0.02em |
| H1 | Inter | 600 | 32px | -0.02em |
| H2 | Inter | 600 | 24px | -0.01em |
| H3 | Inter | 600 | 18px | normal |
| Body | Inter | 400 | 14px | normal |
| Small | Inter | 400 | 12px | +0.01em |
| Mono | JetBrains Mono | 400 | 13px | normal (for numbers/metrics) |
| Overline | Inter | 500 | 10px | +0.08em (UPPERCASE) |

### Spacing System (4px base)

```
space-1:  4px
space-2:  8px
space-3:  12px
space-4:  16px
space-5:  24px
space-6:  32px
space-7:  48px
space-8:  64px
```

### Glassmorphism

All cards use `backdrop-filter: blur(20px)` with subtle `rgba(255,255,255,0.03)` border + `rgba(0,0,0,0.4)` background for a frosted-glass effect.

```css
.card {
  background: rgba(18, 18, 26, 0.8);
  backdrop-filter: blur(20px);
  border: 1px solid rgba(255, 255, 255, 0.05);
  border-radius: 16px;
}
```

---

## 4. Dashboard Design

### 4A. AI Command Center (`/dashboard`)

The executive overview — what a CTO sees first.

| Zone | Widget | Data Source |
|------|--------|-------------|
| Top-left | **AI Risk Pulse** — horizontal bar showing % low/medium/high across all active sprints | `GET /api/v1/reports/project/{id}` aggregated |
| Top-center | **Delivery Health Gauge** — giant semicircular gauge needle | composite risk score (0–100) |
| Top-right | **Active Sprint Count** + **Overdue Tasks** — large stat cards | `GET /api/v1/core/sprints/active` |
| Middle-left | **Sprint Health Trend** — line chart, last 10 weeks | `GET /api/v1/reports/risk-trend` |
| Middle-right | **Team Burnout Heatmap** — grid of team-members × weeks | `GET /api/v1/ai/risk/team/{id}` per team |
| Bottom | **AI Recommendations Feed** — scrolling list of top 5 critical recs | `POST /api/v1/ai/recommendations` |

### 4B. Delivery Risk Center (`/risk/overview`)

A full-page risk matrix:

- **X-axis**: Sprint timeline (weeks)
- **Y-axis**: Teams / projects
- **Cell color**: Green → Yellow → Red based on risk score
- **Click cell**: Opens sprint detail overlay

### 4C. Sprint Health Analytics (`/risk/sprint/:id`)

| Card | Viz |
|------|-----|
| Sprint Info (name, dates, status badge) | — |
| Completion % | Radial gauge |
| Risk Score | Semicircular gauge (green→yellow→red arc) |
| Blocked Tasks | Count badge + list |
| Code Metrics (cyclomatic complexity, churn) | Sparkline trend |
| Burndown Chart | ECharts line + area fill |
| Member Workload Distribution | Horizontal bar chart |
| Risk Factor Breakdown | Radar chart (5 axes: completion, delay, blockers, workload, overdue) |

### 4D. Team Burnout Analytics (`/teams/:id/burnout`)

| Card | Viz |
|------|-----|
| Burnout Score (0–100) | Circular gauge with color zones |
| Workload % per member | Horizontal stacked bar (healthy→caution→critical) |
| Active vs Overdue Tasks | Grouped bar chart |
| Burnout Trend (last 8 weeks) | ECharts line with confidence band |
| Member Detail Table | Name, workload %, overdue count, burnout level badge, action button |
| Warning icon | GSAP shake/pulse when burnout > 70% |

### 4E. Engineering Velocity Analytics (`/teams/:id/velocity`)

| Card | Viz |
|------|-----|
| Velocity (story points per sprint) | Bar chart with trend line overlay |
| Velocity Trend Arrow | Up/down/flat indicator with delta % |
| Sprint-to-Sprint Comparison | Side-by-side bar |
| Task Completion Rate | Donut chart (done vs in-progress vs overdue) |
| Cycle Time Distribution | Box plot or histogram |
| Predictability Index | Number badge (0–100%) with gauge sparkline |

### 4F. AI Recommendation Center (`/recommendations`)

| Section | Behavior |
|---------|----------|
| Filter bar | Priority (all/critical/high/medium), category (sprint/team/task), date range |
| Recommendation cards | Stacked list, priority color-coded left border |
| Card content | Icon, category badge, message, entity link, timestamp |
| Dismiss action | Swipe-to-dismiss or X button, animates card away |
| Mark as read / applied | Toggle state |
| Empty state | "No recommendations — everything looks healthy ✦" with subtle animation |
| Auto-refresh | Poll every 60s, new cards slide in from top |

---

## 5. Visualization Strategy (ECharts Config per Metric)

| Metric | Chart Type | ECharts Config Notes |
|--------|-----------|---------------------|
| Risk Score | Semicircular gauge | `type: 'gauge'`, `startAngle: 180`, `endAngle: 0`, 3 color stops, center label with score + level |
| Burndown | Line + area | `type: 'line'`, `areaStyle: { opacity: 0.15 }`, two series (ideal vs actual), x-axis = sprint days |
| Trend (multi-week) | Line | `smooth: true`, `symbol: 'circle'`, gradient fill under line, tooltip on hover |
| Workload Distribution | Horizontal bar | `type: 'bar'`, `barWidth: 12`, `borderRadius: [0, 6, 6, 0]`, color by category |
| Risk Radar | Radar | `type: 'radar'`, 5 axes, area fill with opacity, max = 100 |
| Burnout Heatmap | Heatmap | `type: 'heatmap'`, x=weeks, y=members, `visualMap` with 3 color stops |
| Velocity | Bar + line | `type: 'bar'` with `type: 'line'` overlay, dual y-axes |
| Task Composition | Donut | `type: 'pie'`, `radius: ['50%', '70%']`, center label, hover emphasis |
| Blockers Network | Graph | `type: 'graph'`, nodes = tasks/teams, edges = dependencies, `force` layout, draggable |
| Delivery Timeline | Gantt-like | Custom series using bar with stacked segments, x=time, y=tasks |
| Team Risk Matrix | Scatter | `type: 'scatter'`, x=velocity, y=burnout, size=team size, color=risk level |

---

## 6. Component Hierarchy

```
<AppShell>
  <Sidebar>
    <Logo />
    <NavItem />  ← repeated
    <ThemeToggle />
    <UserMenu />
  </Sidebar>
  <Topbar>
    <Breadcrumb />
    <CommandPalette />
    <NotificationBell>
      <NotificationDropdown />
    </NotificationBell>
    <Avatar />
  </Topbar>
  <RouterOutlet>
    <!-- lazy feature modules -->
    <DashboardPage>
      <PageHeader>
        <PageTitle />
        <DateRangePicker />
      </PageHeader>
      <MetricGrid>
        <RiskPulseCard>
          <RiskGauge />
          <RiskDistributionBar />
        </RiskPulseCard>
        <StatCard />  ← repeated
      </MetricGrid>
      <ChartPanel>
        <GaugeChart />
        <TrendChart />
        <HeatmapChart />
      </ChartPanel>
      <RecommendationFeed>
        <RecommendationCard />  ← repeated
      </RecommendationFeed>
    </DashboardPage>
  </RouterOutlet>
</AppShell>
```

### Reusable Shared Components (SharedModule)

| Component | Inputs | States |
|-----------|--------|--------|
| `StatCard` | `value`, `label`, `icon`, `trend`, `color` | loading (skeleton), error, normal |
| `GaugeChart` | `value`, `min`, `max`, `thresholds` | loading (pulsing ring), empty (grey arc), normal |
| `TrendChart` | `series[]`, `height`, `showLegend` | loading, empty (flat line), error |
| `HeatmapChart` | `data[][]`, `categories`, `xLabels` | loading, empty (all grey) |
| `RadarChart` | `indicators[]`, `values[]` | loading, empty |
| `RecommendationCard` | `rec: Recommendation`, `onDismiss` | default, dismissed (anim out) |
| `SkeletonLoader` | `type: 'card' / 'chart' / 'table'` | pulsing animation |
| `EmptyState` | `icon`, `title`, `message`, `action` | centered, soft fade-in |
| `ErrorState` | `message`, `retry()` | icon + button |
| `Badge` | `text`, `variant: low/medium/high/critical` | colored dot + label |
| `MetricSparkline` | `data[]`, `color` | tiny inline trend |

---

## 7. Angular Folder Structure

```
src/
├── app/
│   ├── core/
│   │   ├── guards/                   ← auth, role guards
│   │   ├── interceptors/             ← auth (Bearer), error, loading interceptor
│   │   ├── services/
│   │   │   ├── api.service.ts        ← typed HTTP wrapper (all endpoints)
│   │   │   ├── auth.service.ts
│   │   │   ├── theme.service.ts      ← dark/light toggle, persists to localStorage
│   │   │   ├── notification.service.ts
│   │   │   └── search.service.ts     ← ⌘K command palette data
│   │   ├── state/                    ← NgRx or signals store
│   │   │   ├── dashboard.store.ts
│   │   │   ├── risk.store.ts
│   │   │   └── recommendations.store.ts
│   │   └── core.module.ts
│   │
│   ├── shared/
│   │   ├── components/
│   │   │   ├── stat-card/
│   │   │   ├── gauge-chart/
│   │   │   ├── trend-chart/
│   │   │   ├── heatmap-chart/
│   │   │   ├── radar-chart/
│   │   │   ├── recommendation-card/
│   │   │   ├── skeleton-loader/
│   │   │   ├── empty-state/
│   │   │   ├── error-state/
│   │   │   ├── badge/
│   │   │   └── metric-sparkline/
│   │   ├── directives/
│   │   │   ├── gsap-animate.directive.ts   ← reusable GSAP trigger
│   │   │   └── intersection-observer.directive.ts
│   │   ├── pipes/
│   │   │   ├── risk-color.pipe.ts
│   │   │   ├── number-format.pipe.ts
│   │   │   └── time-ago.pipe.ts
│   │   └── shared.module.ts
│   │
│   ├── features/
│   │   ├── dashboard/
│   │   │   ├── pages/
│   │   │   │   └── dashboard-page/
│   │   │   ├── widgets/
│   │   │   │   ├── risk-pulse/
│   │   │   │   ├── delivery-gauge/
│   │   │   │   └── ai-feed/
│   │   │   └── dashboard.module.ts
│   │   │
│   │   ├── risk/
│   │   │   ├── pages/
│   │   │   │   ├── risk-overview-page/
│   │   │   │   ├── sprint-risk-page/
│   │   │   │   └── project-risk-page/
│   │   │   └── risk.module.ts
│   │   │
│   │   ├── teams/
│   │   │   ├── pages/
│   │   │   │   ├── team-list-page/
│   │   │   │   ├── team-burnout-page/
│   │   │   │   └── team-velocity-page/
│   │   │   └── teams.module.ts
│   │   │
│   │   ├── recommendations/
│   │   │   ├── pages/
│   │   │   │   ├── recommendation-list-page/
│   │   │   │   └── recommendation-detail-page/
│   │   │   └── recommendations.module.ts
│   │   │
│   │   ├── reports/
│   │   │   ├── pages/
│   │   │   │   ├── project-report-page/
│   │   │   │   └── sprint-report-page/
│   │   │   └── reports.module.ts
│   │   │
│   │   └── settings/
│   │       └── pages/
│   │           └── settings-page/
│   │
│   └── layout/
│       ├── app-shell/
│       ├── sidebar/
│       ├── topbar/
│       └── layout.module.ts
│
├── assets/
│   ├── icons/                 ← SVG sprite
│   ├── images/
│   └── styles/
│       ├── _variables.scss    ← CSS custom properties (colors, spacing, fonts)
│       ├── _typography.scss
│       ├── _animations.scss   ← reusable keyframes
│       ├── _glassmorphism.scss
│       └── styles.scss        ← global imports
│
├── environments/
│   ├── environment.ts
│   └── environment.prod.ts
│
└── index.html
```

---

## 8. Animation Strategy (GSAP)

| Element | Trigger | Animation | Duration | Easing |
|---------|---------|-----------|----------|--------|
| Page enter | `RouterOutlet.activate` | `fromTo(opacity:0→1, y:20→0)` + stagger child cards 0.08s apart | 400ms | `power3.out` |
| StatCard value | On change | `animate(from: oldVal, to: newVal)` countUp with `Snap.ease` | 600ms | `expo.out` |
| Gauge needle | On data load | `fromTo(angle: 0 → value)` | 800ms | `elastic.out(1, 0.5)` |
| Recommendation card appear | Scroll intersect | `fromTo(opacity:0, scale:0.95 → 1, y:30→0)` | 400ms | `power2.out` |
| Recommendation dismiss | Click X | `to(scale:0.8, opacity:0, x:100)` then `remove()` | 300ms | `back.in(2)` |
| Sidebar expand/collapse | Click hamburger | `to(width: 64↔240)` all children stagger | 300ms | `power2.inOut` |
| Notification dropdown | Bell click | `fromTo(y:-10, opacity:0 → 1)` | 250ms | `power2.out` |
| Pulse glow on high-risk cards | Continuous loop | `to(boxShadow, repeat:-1, yoyo:true)` | 2s | `sine.inOut` |
| Number tick (dashboard) | Scroll into view | `fromTo({value:0}, {value:final, onUpdate})` via `ScrollTrigger` | 1.5s | `expo.out` |
| Chart reveal | IntersectionObserver + ScrollTrigger | `fromTo(clipPath: inset(100%→0%))` or `fromTo(scaleY:0→1)` | 600ms | `power3.out` |
| Hover card lift | Mouseenter | `to(y: -4, boxShadow: glow)` | 200ms | `power2.out` |
| Alert banner slide | New notification arrives | `fromTo(y:-100, opacity:0 → to(y:0, opacity:1))` | 500ms | `bounce.out` |

### GSAP + ScrollTrigger Setup

- Register ScrollTrigger plugin in core module's `APP_INITIALIZER`
- Create a `GsapAnimateDirective` that accepts a `.gsap-animate` config object:
  ```html
  <div [gsapAnimate]="{ type: 'fadeInUp', stagger: 0.08 }"></div>
  ```
- Use `IntersectionObserver` directive to trigger animations only when elements enter viewport

---

## 9. Empty States

| Scenario | Component | Visual |
|----------|-----------|--------|
| No active sprints | `EmptyState` in risk overview | Illustration of a calm sea, "No active sprints — everything is on schedule" |
| No recommendations | `EmptyState` in rec center | Shield icon with checkmark, "All clear — no recommendations" |
| No team data | `EmptyState` in team velocity | Silhouette of people, "Add team members to see velocity analytics" |
| No risk history | `EmptyState` in trend chart | Flat timeline, "Not enough data yet — check back after your first sprint" |
| No search results | `EmptyState` in ⌘K palette | Search icon with ✕, "No results for '{query}'" |
| No notifications | Empty notification dropdown | Bell icon with "No new notifications" |
| Feature not available | `EmptyState` in settings | Lock icon, "This feature is coming soon" |

Each empty state uses a custom SVG illustration (subtle, single-color, animated with GSAP floating).

---

## 10. Loading States

| Component | Loading Treatment |
|-----------|------------------|
| Page | Skeleton layout matching card grid (3 rectangular + 2 tall) with shimmer animation |
| StatCard | Pulsing `SkeletonLoader` placeholder with same dimensions, `border-radius: 12px` |
| GaugeChart | Circular skeleton ring with rotating dash animation |
| TrendChart | Skeleton rectangle with 3 horizontal lines (simulating axes) + shimmer |
| HeatmapChart | Grid of grey squares with pulse opacity loop |
| RecommendationCard | 3 stacked skeleton cards (avatar placeholder + 2 text lines) |
| Table | 5 skeleton rows alternating shimmer |
| Full page initial load | Logo + "Loading your command center..." with a spinning gradient ring |

**Global loading state**: An `HttpInterceptor` sets a `loading$` signal on a `LoadingService`. The `Topbar` shows a thin horizontal gradient progress bar at the top edge (like YouTube) whenever `loading$` is true.

---

## 11. Error States

| Scenario | Component | UX |
|----------|-----------|-----|
| Network failure | `ErrorState` in place of content | "Connection lost" icon, "We couldn't reach our servers", **Retry** button |
| API 401/403 | Auth guard redirect | Redirect to login with toast "Session expired" |
| API 500 | `ErrorState` per card | "Something went wrong" on that card only — other cards remain functional |
| Timeout | `ErrorState` with "This is taking longer than expected" | Retry button, option to go back |
| Partial failure (one chart fails, rest load) | Red border on affected card + error icon | "Failed to load: Sprint Health Trend" with inline retry |
| WebSocket disconnect | Subtle banner in Topbar | "Live updates paused — reconnecting..." with pulsing dot |

**Resilience pattern**: Each data-fetching component uses a `catchError` that:
1. Sets component-level `error` signal
2. Shows `ErrorState` inline (not full-page toast) so sibling cards stay interactive
3. Retry button calls `ngOnInit()` or a dedicated `load()` method

---

## 12. Design System Tokens

```scss
// _variables.scss
:root {
  // Backgrounds
  --bg-primary: #0A0A0F;
  --bg-secondary: #12121A;
  --bg-tertiary: #1A1A2E;
  --bg-hover: #22223A;

  // Borders
  --border-subtle: #2A2A4A;
  --border-glass: rgba(255,255,255,0.05);

  // Accents
  --accent-primary: #6C5CE7;
  --accent-secondary: #00D2D3;
  --accent-success: #00B894;
  --accent-warning: #FDCB6E;
  --accent-danger: #E17055;

  // Text
  --text-primary: #F0F0F5;
  --text-secondary: #8888A0;
  --text-muted: #555570;

  // Charts
  --chart-grid: #2A2A4A;
  --chart-tooltip-bg: rgba(18,18,26,0.95);

  // Glass
  --glass-bg: rgba(18, 18, 26, 0.8);
  --glass-blur: 20px;

  // Spacing
  --space-1: 4px;
  --space-2: 8px;
  --space-3: 12px;
  --space-4: 16px;
  --space-5: 24px;
  --space-6: 32px;
  --space-7: 48px;
  --space-8: 64px;

  // Typography
  --font-sans: 'Inter', system-ui, sans-serif;
  --font-mono: 'JetBrains Mono', monospace;
  --font-display: 'Inter', sans-serif;
}
```
