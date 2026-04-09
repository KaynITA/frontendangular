import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    pathMatch: 'full',
    redirectTo: 'users'
  },
  {
    path: 'login',
    loadComponent: () =>
      import('./pages/login-page/login-page').then((m) => m.LoginPage)
  },
  {
    path: 'register',
    loadComponent: () =>
      import('./pages/register-page/register-page').then((m) => m.RegisterPage)
  },
  {
    path: 'users',
    canMatch: [() => import('./guards/auth.guard').then((m) => m.authGuardCanMatch())],
    loadChildren: () =>
      import('./routes/users.routes').then((m) => m.USERS_ROUTES)
  },
  {
    path: 'products',
    canMatch: [() => import('./guards/auth.guard').then((m) => m.authGuardCanMatch())],
    loadComponent: () =>
      import('./pages/product-page/product-page').then((m) => m.ProductPage)
  },
  {
    path: '**',
    redirectTo: 'users'
  }
];