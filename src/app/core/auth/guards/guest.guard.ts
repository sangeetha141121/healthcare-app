import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';

import { ROLE_HOME_ROUTES } from '../models/role-routes.model';
import { AuthService } from '../services/auth.service';

export const guestGuard: CanActivateFn = () => {
  const auth = inject(AuthService);
  const router = inject(Router);
  const session = auth.session();

  if (!session) {
    return true;
  }

  return router.createUrlTree([ROLE_HOME_ROUTES[session.role]]);
};
