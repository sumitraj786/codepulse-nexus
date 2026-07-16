import { Injectable } from '@angular/core';
import { MatSnackBar, MatSnackBarConfig } from '@angular/material/snack-bar';

export interface AppNotification {
  id: string;
  type: 'success' | 'error' | 'warning' | 'info';
  title: string;
  message?: string;
  duration?: number;
}

@Injectable({ providedIn: 'root' })
export class NotificationService {
  constructor(private snackBar: MatSnackBar) {}

  success(title: string, message?: string): void {
    this.show({ id: crypto.randomUUID(), type: 'success', title, message });
  }

  error(title: string, message?: string): void {
    this.show(
      { id: crypto.randomUUID(), type: 'error', title, message },
      { duration: 8000, panelClass: 'notification-error' },
    );
  }

  warning(title: string, message?: string): void {
    this.show(
      { id: crypto.randomUUID(), type: 'warning', title, message },
      { duration: 5000, panelClass: 'notification-warning' },
    );
  }

  info(title: string, message?: string): void {
    this.show({ id: crypto.randomUUID(), type: 'info', title, message });
  }

  private show(
    notification: AppNotification,
    overrides?: MatSnackBarConfig,
  ): void {
    const config: MatSnackBarConfig = {
      duration: notification.duration ?? 4000,
      horizontalPosition: 'end',
      verticalPosition: 'top',
      panelClass: `notification-${notification.type}`,
      ...overrides,
    };
    this.snackBar.open(notification.title, undefined, config);
  }
}
