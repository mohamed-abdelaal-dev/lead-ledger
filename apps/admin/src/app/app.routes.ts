import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';
import { roleGuard } from './core/guards/role.guard';

export const routes: Routes = [
    {
        path: 'login',
        loadComponent: () => import('./pages/login/login.component').then(m => m.LoginComponent),
    },
    {
        path: '',
        canActivate: [authGuard],
        loadComponent: () => import('./layout/admin-layout.component').then(m => m.AdminLayoutComponent),
        children: [
            {
                path: '',
                redirectTo: 'dashboard',
                pathMatch: 'full',
            },
            {
                path: 'dashboard',
                loadComponent: () => import('./pages/dashboard/dashboard.component').then(m => m.DashboardComponent),
            },
            {
                path: 'leads',
                loadComponent: () => import('./pages/leads/load-list/leads-list.component').then(m => m.LeadsListComponent),
            },
            {
                path: 'leads/:id',
                loadComponent: () => import('./pages/leads/load-details/lead-detail.component').then(m => m.LeadDetailComponent),
            },
            {
                path: 'audit',
                loadComponent: () => import('./pages/audit/audit-log.component').then(m => m.AuditLogComponent),
                canActivate: [roleGuard],
                data: { roles: ['Admin', 'Agent'] },
            },
            {
                path: 'users',
                loadComponent: () => import('./pages/users/users.component').then(m => m.UsersComponent),
                canActivate: [roleGuard],
                data: { roles: ['Admin'] },
            },
        ],
    },
    {
        path: '**',
        redirectTo: '',
    },
];
