// Directives
export { AnimateOnEnterDirective } from './directives/animate-on-enter.directive';
export type { AnimateVariant } from './directives/animate-on-enter.directive';
export { CountUpDirective } from './directives/count-up.directive';
export { StaggerListDirective } from './directives/stagger-list.directive';

// Services
export { AnimationPreferencesService } from './services/animation-preferences.service';
export { PageTransitionService } from './services/page-transition.service';

// Utilities
export {
  animateDashboardCards,
  animateDashboardCharts,
  animateDashboardGauge,
  animateDashboardRow,
} from './utils/dashboard-animations';
export type { DashboardAnimOptions } from './utils/dashboard-animations';

export {
  animateSidebarCollapse,
  animateSidebarExpand,
  animateSidebarCollapseToIcon,
  animateSidebarItems,
  animateSidebarLabel,
} from './utils/sidebar-animations';

export {
  animateNotificationBell,
  animateNotificationDot,
  animateAvatarMenu,
  animateTopbarSearch,
} from './utils/topbar-animations';

export {
  animateSkeletonShimmer,
  animatePulseGlow,
  animateLoadingFade,
  animateProgressBar,
} from './utils/loading-animations';

export { animateNumberRollup } from './utils/number-rollup';
export type { NumberRollupConfig } from './utils/number-rollup';
