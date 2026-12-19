import { inject } from '@angular/core';
import {
  HttpInterceptorFn,
  HttpRequest,
  HttpHandlerFn,
  HttpErrorResponse,
} from '@angular/common/http';
import {
  BehaviorSubject,
  Observable,
  catchError,
  filter,
  finalize,
  switchMap,
  take,
  throwError,
} from 'rxjs';
import { MessageService } from 'primeng/api';
import { AuthService } from './auth.service';

let isRefreshing = false;
const refreshTokenSubject = new BehaviorSubject<string | null>(null);

function addTokenHeader(req: HttpRequest<unknown>, token: string): HttpRequest<unknown> {
  return req.clone({
    setHeaders: {
      Authorization: `Bearer ${token}`,
      'X-Client-App': 'Sakai-Angular-v22',
    },
  });
}

function handle401Error(
  req: HttpRequest<unknown>,
  next: HttpHandlerFn,
  authService: AuthService,
  messageService: MessageService,
): Observable<any> {
  if (!isRefreshing) {
    isRefreshing = true;
    refreshTokenSubject.next(null);

    return authService.refreshAccessToken().pipe(
      switchMap((session) => {
        refreshTokenSubject.next(session.accessToken);
        return next(addTokenHeader(req, session.accessToken));
      }),
      catchError((refreshErr) => {
        refreshTokenSubject.error(refreshErr);
        messageService.add({
          severity: 'error',
          summary: 'Session Expired',
          detail: 'Your session could not be renewed. Please sign in again.',
        });
        authService.logout();
        return throwError(() => refreshErr);
      }),
      finalize(() => {
        isRefreshing = false;
      }),
    );
  }

  return refreshTokenSubject.pipe(
    filter((token): token is string => token !== null),
    take(1),
    switchMap((newToken) => next(addTokenHeader(req, newToken))),
  );
}

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const authService = inject(AuthService);
  const messageService = inject(MessageService);

  const isAuthEndpoint = req.url.includes('/auth/login') || req.url.includes('/auth/refresh');
  const currentToken = authService.accessToken();

  const outgoingReq = currentToken && !isAuthEndpoint ? addTokenHeader(req, currentToken) : req;

  return next(outgoingReq).pipe(
    catchError((error: HttpErrorResponse) => {
      if (error.status === 401 && !isAuthEndpoint) {
        return handle401Error(outgoingReq, next, authService, messageService);
      }

      if (error.status === 403) {
        messageService.add({
          severity: 'warn',
          summary: 'Access Denied',
          detail: 'You do not have permission to perform this action.',
        });
      }

      return throwError(() => error);
    }),
  );
};
