import { gsap } from 'gsap';

export function animateSidebarCollapse(
  sidebar: HTMLElement,
  toggleIcon?: HTMLElement,
  collapsedWidth = 64,
  expandedWidth = 240,
): void {
  const isCollapsed = sidebar.offsetWidth <= collapsedWidth + 10;
  const target = isCollapsed ? expandedWidth : collapsedWidth;

  gsap.to(sidebar, {
    width: target,
    duration: 0.3,
    ease: 'power2.inOut',
  });

  if (toggleIcon) {
    gsap.to(toggleIcon, {
      rotation: isCollapsed ? 0 : 180,
      duration: 0.3,
      ease: 'power2.inOut',
    });
  }
}

export function animateSidebarExpand(sidebar: HTMLElement, options?: { duration?: number }): void {
  gsap.to(sidebar, {
    width: 240,
    duration: options?.duration ?? 0.3,
    ease: 'power2.inOut',
  });
}

export function animateSidebarCollapseToIcon(sidebar: HTMLElement, options?: { duration?: number }): void {
  gsap.to(sidebar, {
    width: 64,
    duration: options?.duration ?? 0.3,
    ease: 'power2.inOut',
  });
}

export function animateSidebarItems(
  items: HTMLElement[],
  visible: boolean,
  options?: { stagger?: number; duration?: number },
): void {
  if (visible) {
    gsap.fromTo(
      items,
      { opacity: 0, x: -12 },
      {
        opacity: 1,
        x: 0,
        duration: options?.duration ?? 0.25,
        stagger: options?.stagger ?? 0.04,
        ease: 'power1.out',
      },
    );
  } else {
    gsap.to(items, {
      opacity: 0,
      x: -12,
      duration: 0.15,
      stagger: 0.02,
      ease: 'power1.in',
    });
  }
}

export function animateSidebarLabel(label: HTMLElement, visible: boolean): void {
  gsap.to(label, {
    opacity: visible ? 1 : 0,
    x: visible ? 0 : -8,
    duration: 0.2,
    ease: 'power1.out',
  });
}
