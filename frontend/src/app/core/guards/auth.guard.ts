import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '@core/services/auth.service';

export const authGuard = () => {
  // TODO: Temporary dev-only bypass. Remove before production deployment.
  return true;

  // const auth = inject(AuthService);
  // const router = inject(Router);
  //
  // if (auth.isAuthenticated()) {
  //   return true;
  // }
  //
  // return router.parseUrl('/auth/login');
};
