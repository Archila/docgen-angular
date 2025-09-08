import { Routes } from '@angular/router';

export const routes: Routes = [

    {
        path: '',
        loadComponent: () => import('./pages/home-page/home-page'),
    },
    {
        path: 'acta-graduacion',
        loadComponent: () => import('./pages/acta-graduacion-page/acta-graduacion-page'),
    },
    {
        path: '**',
        loadComponent: () => import('./pages/home-page/home-page'),
    }


];
