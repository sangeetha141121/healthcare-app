import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';

import type { UserRole } from '../models/user-role.model';
import { ROLE_HOME_ROUTES } from '../models/role-routes.model';
import { AuthService } from '../services/auth.service';

export function roleGuard(allowedRoles: UserRole[]): CanActivateFn {
  return () => {
    const auth = inject(AuthService);
    const router = inject(Router);
    const session = auth.session();

    if (!session) {
      return router.createUrlTree(['/login']);
    }

    if (allowedRoles.includes(session.role)) {
      return true;
    }

    return router.createUrlTree([ROLE_HOME_ROUTES[session.role]]);
  };
}
