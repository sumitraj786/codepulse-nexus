import { HttpInterceptorFn, HttpErrorResponse } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, throwError } from 'rxjs';
import { NotificationService } from '@core/services/notification.service';

export const errorInterceptor: HttpInterceptorFn = (req, next) => {
  const notification = inject(NotificationService);

  return next(req).pipe(
    catchError((err: HttpErrorResponse) => {
      if (err.status === 401) {
        notification.warning('Session expired', 'Please log in again');
      } else if (err.status === 403) {
        notification.error('Access denied', 'You do not have permission');
      } else if (err.status >= 500) {
        notification.error('Server error', 'Something went wrong. Please try again.');
      } else if (err.status === 0) {
        notification.error('Network error', 'Unable to reach the server');
      }
      return throwError(() => err);
    }),
  );
};
