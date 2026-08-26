import { Injectable, signal } from '@angular/core';

declare const navigator: Navigator & { deviceMemory?: number };

@Injectable({ providedIn: 'root' })
export class AnimationPreferencesService {
  private motionQuery: MediaQueryList;
  private _prefersReducedMotion = signal(false);
  private _isLowEndDevice = signal(false);

  readonly shouldReduceMotion = () => this._prefersReducedMotion() || this._isLowEndDevice();

  constructor() {
    this.motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    this._prefersReducedMotion.set(this.motionQuery.matches);

    this.motionQuery.addEventListener('change', (e: MediaQueryListEvent) => {
      this._prefersReducedMotion.set(e.matches);
    });

    this.detectLowEndDevice();
  }

  private detectLowEndDevice(): void {
    const mem = navigator.deviceMemory;
    const cores = navigator.hardwareConcurrency;

    if (mem !== undefined && mem < 4) this._isLowEndDevice.set(true);
    if (cores !== undefined && cores < 4) this._isLowEndDevice.set(true);
  }
}
