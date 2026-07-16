import { Injectable, inject } from '@angular/core';
import { Router, NavigationEnd } from '@angular/router';
import { filter } from 'rxjs/operators';
import { gsap } from 'gsap';
import { AnimationPreferencesService } from './animation-preferences.service';

@Injectable({ providedIn: 'root' })
export class PageTransitionService {
  private router = inject(Router);
  private prefs = inject(AnimationPreferencesService);

  private currentTimeline: gsap.core.Timeline | null = null;

  connect(container: HTMLElement): void {
    this.router.events
      .pipe(filter((e): e is NavigationEnd => e instanceof NavigationEnd))
      .subscribe(() => {
        if (this.prefs.shouldReduceMotion()) return;
        gsap.from(container, {
          opacity: 0,
          y: 16,
          duration: 0.35,
          ease: 'power2.out',
        });
      });
  }

  transitionOut(element: HTMLElement): Promise<void> {
    return new Promise((resolve) => {
      if (this.prefs.shouldReduceMotion()) {
        resolve();
        return;
      }
      gsap.to(element, {
        opacity: 0,
        y: -8,
        duration: 0.18,
        ease: 'power1.in',
        onComplete: () => resolve(),
      });
    });
  }

  transitionIn(element: HTMLElement): Promise<void> {
    return new Promise((resolve) => {
      if (this.prefs.shouldReduceMotion()) {
        resolve();
        return;
      }
      gsap.fromTo(
        element,
        { opacity: 0, y: 16 },
        {
          opacity: 1,
          y: 0,
          duration: 0.35,
          ease: 'power2.out',
          onComplete: () => resolve(),
        },
      );
    });
  }

  sequence(leaveEl: HTMLElement, enterEl: HTMLElement): Promise<void> {
    return new Promise((resolve) => {
      if (this.prefs.shouldReduceMotion()) {
        resolve();
        return;
      }

      this.currentTimeline?.kill();
      const tl = gsap.timeline({ onComplete: () => resolve() });

      tl.to(leaveEl, { opacity: 0, y: -10, duration: 0.18, ease: 'power1.in' })
        .fromTo(enterEl, { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.35, ease: 'power2.out' });

      this.currentTimeline = tl;
    });
  }

  dispose(): void {
    this.currentTimeline?.kill();
    this.currentTimeline = null;
  }
}
