import { HttpInterceptorFn, HttpErrorResponse } from '@angular/common/http';
import { catchError, throwError } from 'rxjs';

export const errorInterceptor: HttpInterceptorFn = (req, next) => {
    return next(req).pipe(
        catchError((error: HttpErrorResponse) => {
            let errorMessage = 'An error occurred';

            if (error.error instanceof ErrorEvent) {
                // Client-side error
                errorMessage = error.error.message;
            } else {
                // Server-side error
                errorMessage = error.error?.message || error.statusText;
            }

            // Log error for debugging
            console.error('HTTP Error:', {
                status: error.status,
                message: errorMessage,
                url: req.url,
            });

            return throwError(() => ({
                status: error.status,
                message: errorMessage,
                originalError: error,
            }));
        }),
    );
};
