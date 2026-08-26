import { gsap } from 'gsap';

export interface DashboardAnimOptions {
  cardStagger?: number;
  cardDelay?: number;
  chartStagger?: number;
  gaugeDuration?: number;
}

export function animateDashboardCards(cards: HTMLElement[], options?: DashboardAnimOptions): void {
  gsap.from(cards, {
    opacity: 0,
    y: 30,
    duration: 0.5,
    stagger: options?.cardStagger ?? 0.08,
    delay: options?.cardDelay ?? 0,
    ease: 'power2.out',
  });
}

export function animateDashboardCharts(charts: HTMLElement[], options?: DashboardAnimOptions): void {
  gsap.from(charts, {
    opacity: 0,
    scale: 0.95,
    duration: 0.55,
    stagger: options?.chartStagger ?? 0.1,
    ease: 'power2.out',
  });
}

export function animateDashboardGauge(gauge: HTMLElement, options?: DashboardAnimOptions): void {
  gsap.from(gauge, {
    scale: 0.8,
    opacity: 0,
    duration: options?.gaugeDuration ?? 0.6,
    ease: 'back.out(1.4)',
  });
}

export function animateDashboardRow(row: HTMLElement): void {
  gsap.from(row, {
    opacity: 0,
    y: 20,
    duration: 0.4,
    ease: 'power2.out',
  });
}
