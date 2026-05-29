import { Routes } from '@angular/router';

import { authGuard } from './core/auth/guards/auth.guard';
import { guestGuard } from './core/auth/guards/guest.guard';
import { roleGuard } from './core/auth/guards/role.guard';
import { UserRole } from './core/auth/models/user-role.model';

export const routes: Routes = [
  { path: '', redirectTo: 'login', pathMatch: 'full' },
  {
    path: 'login',
    loadComponent: () => import('./features/login/login.component').then((m) => m.LoginComponent),
    canActivate: [guestGuard],
  },
  {
    path: 'admin/home',
    loadComponent: () =>
      import('./features/home/admin-home.component').then((m) => m.AdminHomeComponent),
    canActivate: [authGuard, roleGuard([UserRole.Admin])],
  },
  {
    path: 'doctor/home',
    loadComponent: () =>
      import('./features/home/doctor-home.component').then((m) => m.DoctorHomeComponent),
    canActivate: [authGuard, roleGuard([UserRole.Doctor])],
  },
  {
    path: 'doctor/profile',
    loadComponent: () =>
      import('./features/profile/doctor-profile/doctor-profile.component').then(
        (m) => m.DoctorProfileComponent,
      ),
    canActivate: [authGuard, roleGuard([UserRole.Doctor])],
  },
  {
    path: 'patient/home',
    loadComponent: () =>
      import('./features/home/patient-home.component').then((m) => m.PatientHomeComponent),
    canActivate: [authGuard, roleGuard([UserRole.Patient])],
  },
  {
    path: 'patient/profile',
    loadComponent: () =>
      import('./features/profile/patient-profile/patient-profile.component').then(
        (m) => m.PatientProfileComponent,
      ),
    canActivate: [authGuard, roleGuard([UserRole.Patient])],
  },
  { path: '**', redirectTo: 'login' },
];
