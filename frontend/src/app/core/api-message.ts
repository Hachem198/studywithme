import { HttpErrorResponse } from '@angular/common/http';

export function apiMessage(error: unknown): string {
  if (error instanceof HttpErrorResponse) {
    const body = error.error as { message?: unknown } | null;
    if (body && typeof body === 'object' && typeof body.message === 'string' && body.message) {
      return body.message;
    }
  }
  return 'Une erreur est survenue.';
}
