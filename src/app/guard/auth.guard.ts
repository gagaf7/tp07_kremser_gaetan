import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { Store } from '@ngxs/store';
import { AuthState } from '../../shared/states/auth-state';

export const authGuard = () => {
  const store = inject(Store);
  const router = inject(Router);

  const isAuthenticated = store.selectSnapshot(AuthState.isAuthenticated);
  if (isAuthenticated) {
    return true;
  }

  // Optional: check if token exists only (if isAuthenticated isn't set yet)
  const token = store.selectSnapshot(AuthState.token);
  if (token) {
      return true;
  }

  return router.navigate(['/sign-in']);
};
