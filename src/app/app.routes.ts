import { inject } from '@angular/core';
import { Routes } from '@angular/router';
import { reserveA } from './guards/role.guard';
import { SessionService } from './services/session.service';

export const routes: Routes = [
  {
    path: '',
    pathMatch: 'full',
    redirectTo: () => (inject(SessionService).peut('voirBilan') ? '/bilan' : '/clients'),
  },
  {
    path: 'bilan',
    title: 'Bilan · Cahier de gestion des dettes',
    canActivate: [reserveA('voirBilan')],
    loadComponent: () => import('./pages/bilan/bilan.component').then((m) => m.BilanComponent),
  },
  {
    path: 'clients',
    title: 'Clients · Cahier de gestion des dettes',
    loadComponent: () => import('./pages/clients/clients.component').then((m) => m.ClientsComponent),
  },
  {
    path: 'clients/:id',
    title: 'Compte client · Cahier de gestion des dettes',
    loadComponent: () => import('./pages/compte/compte.component').then((m) => m.CompteComponent),
  },
  {
    path: 'dettes',
    title: 'Dettes · Cahier de gestion des dettes',
    loadComponent: () => import('./pages/dettes/dettes.component').then((m) => m.DettesComponent),
  },
  { path: '**', redirectTo: '' },
];
