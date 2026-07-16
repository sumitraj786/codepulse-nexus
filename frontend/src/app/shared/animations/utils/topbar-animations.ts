import { gsap } from 'gsap';

export function animateNotificationBell(bell: HTMLElement, intensity: 'subtle' | 'full' = 'subtle'): void {
  if (intensity === 'full') {
    gsap.timeline()
      .to(bell, { rotation: -20, duration: 0.08, ease: 'power1.inOut' })
      .to(bell, { rotation: 18, duration: 0.08, ease: 'power1.inOut' })
      .to(bell, { rotation: -12, duration: 0.06, ease: 'power1.inOut' })
      .to(bell, { rotation: 6, duration: 0.06, ease: 'power1.inOut' })
      .to(bell, { rotation: 0, duration: 0.06, ease: 'power1.inOut' });
  } else {
    gsap.timeline()
      .to(bell, { rotation: -12, duration: 0.06, ease: 'power1.inOut' })
      .to(bell, { rotation: 8, duration: 0.06, ease: 'power1.inOut' })
      .to(bell, { rotation: 0, duration: 0.06, ease: 'power1.inOut' });
  }
}

export function animateNotificationDot(dot: HTMLElement, hasNotifications: boolean): void {
  if (hasNotifications) {
    gsap.fromTo(
      dot,
      { scale: 0, opacity: 0 },
      { scale: 1, opacity: 1, duration: 0.25, ease: 'back.out(2)' },
    );
    gsap.to(dot, {
      scale: 1.15,
      duration: 0.6,
      repeat: -1,
      yoyo: true,
      ease: 'power1.inOut',
    });
  } else {
    gsap.to(dot, { scale: 0, opacity: 0, duration: 0.2, ease: 'power1.in' });
  }
}

export function animateAvatarMenu(menu: HTMLElement, isOpen: boolean): void {
  if (isOpen) {
    gsap.fromTo(
      menu,
      { opacity: 0, scale: 0.95, y: -6 },
      { opacity: 1, scale: 1, y: 0, duration: 0.2, ease: 'power2.out' },
    );
  } else {
    gsap.to(menu, {
      opacity: 0,
      scale: 0.95,
      y: -4,
      duration: 0.15,
      ease: 'power1.in',
    });
  }
}

export function animateTopbarSearch(searchInput: HTMLElement, focused: boolean): void {
  if (focused) {
    gsap.to(searchInput, {
      width: '100%',
      duration: 0.25,
      ease: 'power2.out',
    });
  }
}
