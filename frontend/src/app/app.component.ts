import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { LoadingIndicatorComponent } from '@shared/components/loading-indicator/loading-indicator.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, LoadingIndicatorComponent],
  template: `
    <app-loading-indicator />
    <router-outlet />
  `,
  styles: [`
    :host { display: contents; }
  `],
})
export class AppComponent {}
