import { Routes } from '@angular/router';

import { authGuard } from './core/auth.guard';

export const routes: Routes = [
  {
    path: 'login',
    loadComponent: () => import('./pages/login/login.component').then((m) => m.LoginComponent),
    title: 'Login - Unitrix Dashboard',
  },
  {
    path: '',
    loadComponent: () => import('./layout/shell/shell.component').then((m) => m.ShellComponent),
    canActivate: [authGuard],
    children: [
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
      {
        path: 'dashboard',
        loadComponent: () =>
          import('./pages/dashboard/dashboard.component').then((m) => m.DashboardComponent),
        title: 'Dashboard - Unitrix',
      },
      {
        path: 'employees',
        loadComponent: () =>
          import('./pages/employees/employees.component').then((m) => m.EmployeesComponent),
        title: 'Employees - Unitrix',
      },
      {
        path: 'attendance',
        loadComponent: () =>
          import('./pages/attendance/attendance.component').then((m) => m.AttendanceComponent),
        title: 'Attendance - Unitrix',
      },
      {
        path: 'reports',
        loadComponent: () =>
          import('./pages/reports/reports.component').then((m) => m.ReportsComponent),
        title: 'Reports - Unitrix',
      },
      {
        path: 'roles',
        loadComponent: () => import('./pages/roles/roles.component').then((m) => m.RolesComponent),
        title: 'Roles & Permissions - Unitrix',
      },
      {
        path: 'locations',
        loadComponent: () =>
          import('./pages/locations/locations.component').then((m) => m.LocationsComponent),
        title: 'Locations - Unitrix',
      },
      {
        path: 'departments',
        loadComponent: () =>
          import('./pages/departments/departments.component').then((m) => m.DepartmentsComponent),
        title: 'Departments - Unitrix',
      },
      {
        path: 'designations',
        loadComponent: () =>
          import('./pages/designations/designations.component').then((m) => m.DesignationsComponent),
        title: 'Designations - Unitrix',
      },
      {
        path: 'settings',
        loadComponent: () =>
          import('./pages/settings/settings.component').then((m) => m.SettingsComponent),
        title: 'Settings - Unitrix',
      },
    ],
  },
  { path: '**', redirectTo: 'dashboard' },
];
