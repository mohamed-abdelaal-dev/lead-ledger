import { inject } from '@angular/core';
import { Router, CanActivateFn } from '@angular/router';
import { AuthFacade } from '@leadledger/data-access';

export const authGuard: CanActivateFn = () => {
    const authFacade = inject(AuthFacade);
    const router = inject(Router);

    if (authFacade.isAuthenticated()) {
        return true;
    }

    router.navigate(['/login']);
    return false;
};
