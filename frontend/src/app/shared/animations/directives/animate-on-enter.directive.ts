import { Directive, ElementRef, Input, OnInit, OnDestroy, inject } from '@angular/core';
import { gsap } from 'gsap';
import { AnimationPreferencesService } from '../services/animation-preferences.service';

export type AnimateVariant = 'fadeUp' | 'fadeLeft' | 'fadeRight' | 'scaleIn';

const FROM_MAP: Record<AnimateVariant, gsap.TweenVars> = {
  fadeUp: { opacity: 0, y: 40 },
  fadeLeft: { opacity: 0, x: -40 },
  fadeRight: { opacity: 0, x: 40 },
  scaleIn: { opacity: 0, scale: 0.85 },
};

const TO_MAP: Record<AnimateVariant, gsap.TweenVars> = {
  fadeUp: { opacity: 1, y: 0 },
  fadeLeft: { opacity: 1, x: 0 },
  fadeRight: { opacity: 1, x: 0 },
  scaleIn: { opacity: 1, scale: 1 },
};

@Directive({
  selector: '[appAnimateOnEnter]',
  standalone: true,
})
export class AnimateOnEnterDirective implements OnInit, OnDestroy {
  private el = inject(ElementRef<HTMLElement>);
  private prefs = inject(AnimationPreferencesService);

  @Input('appAnimateOnEnter') variant: AnimateVariant = 'fadeUp';
  @Input() appAnimateDuration = 0.6;
  @Input() appAnimateDelay = 0;
  @Input() appAnimateThreshold = 0.15;

  private observer: IntersectionObserver | null = null;
  private hasAnimated = false;

  ngOnInit(): void {
    const target = this.el.nativeElement;

    if (this.prefs.shouldReduceMotion()) {
      gsap.set(target, { opacity: 1, y: 0, x: 0, scale: 1 });
      return;
    }

    gsap.set(target, FROM_MAP[this.variant]);

    this.observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !this.hasAnimated) {
          this.hasAnimated = true;
          gsap.to(target, {
            ...TO_MAP[this.variant],
            duration: this.appAnimateDuration,
            delay: this.appAnimateDelay,
            ease: 'power3.out',
          });
          this.observer?.unobserve(target);
        }
      },
      { threshold: this.appAnimateThreshold },
    );
    this.observer.observe(target);
  }

  ngOnDestroy(): void {
    this.observer?.disconnect();
  }
}
