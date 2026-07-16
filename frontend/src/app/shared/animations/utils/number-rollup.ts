import { gsap } from 'gsap';

export interface NumberRollupConfig {
  element: HTMLElement;
  from?: number;
  to: number;
  duration?: number;
  delay?: number;
  prefix?: string;
  suffix?: string;
  decimals?: number;
  ease?: string;
}

export function animateNumberRollup(config: NumberRollupConfig): gsap.core.Tween {
  const {
    element,
    from = 0,
    to,
    duration = 1.2,
    delay = 0,
    prefix = '',
    suffix = '',
    decimals = 0,
    ease = 'power2.out',
  } = config;

  const proxy = { val: from };

  element.textContent = `${prefix}${from.toFixed(decimals)}${suffix}`;

  return gsap.to(proxy, {
    val: to,
    duration,
    delay,
    ease,
    onUpdate: () => {
      element.textContent = `${prefix}${proxy.val.toFixed(decimals)}${suffix}`;
    },
  });
}
