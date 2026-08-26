import { Directive, ElementRef, Input, OnInit, OnDestroy, inject } from '@angular/core';
import { gsap } from 'gsap';
import { AnimationPreferencesService } from '../services/animation-preferences.service';

@Directive({
  selector: '[appCountUp]',
  standalone: true,
})
export class CountUpDirective implements OnInit, OnDestroy {
  private el = inject(ElementRef<HTMLElement>);
  private prefs = inject(AnimationPreferencesService);

  @Input({ required: true }) appCountUp = 0;
  @Input() appCountUpDuration = 1.2;
  @Input() appCountUpDelay = 0.1;
  @Input() appCountUpPrefix = '';
  @Input() appCountUpSuffix = '';
  @Input() appCountUpDecimals = 0;

  private observer: IntersectionObserver | null = null;
  private hasAnimated = false;
  private tween: gsap.core.Tween | null = null;

  ngOnInit(): void {
    const target = this.el.nativeElement;

    if (this.prefs.shouldReduceMotion()) {
      target.textContent = `${this.appCountUpPrefix}${this.appCountUp.toFixed(this.appCountUpDecimals)}${this.appCountUpSuffix}`;
      return;
    }

    this.observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !this.hasAnimated) {
          this.hasAnimated = true;
          this.animateCount(target);
          this.observer?.unobserve(target);
        }
      },
      { threshold: 0.2 },
    );
    this.observer.observe(target);
  }

  private animateCount(target: HTMLElement): void {
    const { appCountUp: targetVal, appCountUpDuration: dur, appCountUpDelay: delay, appCountUpPrefix: prefix, appCountUpSuffix: suffix, appCountUpDecimals: decimals } = this;

    const proxy = { val: 0 };

    this.tween = gsap.to(proxy, {
      val: targetVal,
      duration: dur,
      delay,
      ease: 'power2.out',
      onUpdate: () => {
        target.textContent = `${prefix}${proxy.val.toFixed(decimals)}${suffix}`;
      },
    });
  }

  ngOnDestroy(): void {
    this.tween?.kill();
    this.observer?.disconnect();
  }
}
