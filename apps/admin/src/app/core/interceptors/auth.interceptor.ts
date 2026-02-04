import { HttpInterceptorFn, HttpRequest, HttpHandlerFn, HttpErrorResponse } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, throwError, from, switchMap, Observable } from 'rxjs';
import { AuthService } from '../services/auth.service';

export const authInterceptor: HttpInterceptorFn = (req: HttpRequest<unknown>, next: HttpHandlerFn) => {
    const authService = inject(AuthService);
    const token = authService.accessToken();

    // Skip auth for login/refresh endpoints
    if (req.url.includes('/auth/login') || req.url.includes('/auth/refresh')) {
        return next(req);
    }

    // Add token to request
    if (token) {
        req = req.clone({
            setHeaders: {
                Authorization: `Bearer ${token}`,
            },
        });
    }

    return next(req).pipe(
        catchError((error: HttpErrorResponse) => {
            if (error.status === 401 && !req.url.includes('/auth/')) {
                // Try to refresh token - convert Promise to Observable
                return from(authService.refreshTokens()).pipe(
                    switchMap((success) => {
                        if (success) {
                            const newToken = authService.accessToken();
                            const retryReq = req.clone({
                                setHeaders: {
                                    Authorization: `Bearer ${newToken}`,
                                },
                            });
                            return next(retryReq);
                        } else {
                            authService.logout();
                            return throwError(() => error);
                        }
                    })
                );
            }
            return throwError(() => error);
        }),
    );
};
