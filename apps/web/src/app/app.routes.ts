import { Routes } from '@angular/router';

export const routes: Routes = [
    {
        path: '',
        loadComponent: () => import('./pages/home/home.component').then(m => m.HomeComponent),
    },
    {
        path: 'submit',
        loadComponent: () => import('./pages/lead-form/lead-form.component').then(m => m.LeadFormComponent),
    },
    {
        path: 'success',
        loadComponent: () => import('./pages/success/success.component').then(m => m.SuccessComponent),
    },
    {
        path: 'error',
        loadComponent: () => import('./pages/error/error.component').then(m => m.ErrorComponent),
    },
    {
        path: '**',
        redirectTo: '',
    },
];
