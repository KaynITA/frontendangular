import { inject } from '@angular/core';
import { CanMatchFn, Router, UrlSegment } from '@angular/router';
import { AuthService } from '../services/auth.service';

export function authGuardCanMatch(): CanMatchFn {
  return (_route, segments: UrlSegment[]) => {
    const auth = inject(AuthService);
    const router = inject(Router);

    if (auth.isAuthenticated()) {
      return true;
    }

    const redirect = '/' + segments.map((s) => s.path).join('/');
    return router.createUrlTree(['/login'], {
      queryParams: redirect !== '/' ? { redirect } : undefined
    });
  };
}

