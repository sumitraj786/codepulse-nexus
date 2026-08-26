import { Directive, ElementRef, Input, OnInit, OnDestroy, inject } from '@angular/core';
import { gsap } from 'gsap';
import { AnimationPreferencesService } from '../services/animation-preferences.service';

@Directive({
  selector: '[appStaggerList]',
  standalone: true,
})
export class StaggerListDirective implements OnInit, OnDestroy {
  private el = inject(ElementRef<HTMLElement>);
  private prefs = inject(AnimationPreferencesService);

  @Input() appStaggerStagger = 0.07;
  @Input() appStaggerDuration = 0.45;
  @Input() appStaggerDelay = 0;
  @Input() appStaggerFrom: 'start' | 'end' | 'center' = 'start';
  @Input() appStaggerAxis: 'y' | 'x' = 'y';
  @Input() appStaggerDistance = 20;

  private observer: IntersectionObserver | null = null;
  private hasAnimated = false;

  ngOnInit(): void {
    const container = this.el.nativeElement;
    const children = Array.from(container.children) as HTMLElement[];
    if (!children.length) return;

    if (this.prefs.shouldReduceMotion()) {
      gsap.set(children, { opacity: 1, y: 0, x: 0 });
      return;
    }

    const fromVars: gsap.TweenVars = { opacity: 0 };
    fromVars[this.appStaggerAxis] = this.appStaggerDistance;
    gsap.set(children, fromVars);

    this.observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !this.hasAnimated) {
          this.hasAnimated = true;
          const toVars: gsap.TweenVars = {
            opacity: 1,
            y: 0,
            x: 0,
            duration: this.appStaggerDuration,
            delay: this.appStaggerDelay,
            stagger: { each: this.appStaggerStagger, from: this.appStaggerFrom },
            ease: 'power2.out',
          };
          gsap.to(children, toVars);
          this.observer?.unobserve(container);
        }
      },
      { threshold: 0.08 },
    );
    this.observer.observe(container);
  }

  ngOnDestroy(): void {
    this.observer?.disconnect();
  }
}
