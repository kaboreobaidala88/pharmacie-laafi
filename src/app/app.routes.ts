import { Routes } from '@angular/router';
import { AuthentificationComponent } from './pages/authentification/authentification.component';
import { TableauDeBordComponent } from './pages/tableau-de-bord/tableau-de-bord.component';
import { MedicamentsComponent } from './pages/medicaments/medicaments.component';
import { VentesComponent } from './pages/ventes/ventes.component';
import { AdminGuard } from './guards/admin.guard';
export const routes: Routes = [
  { path: '', redirectTo: '/authentification', pathMatch: 'full' },
  { path: 'authentification', component: AuthentificationComponent },
  { path: 'tableau-de-bord', component: TableauDeBordComponent },
  { path: 'medicaments', component: MedicamentsComponent, canActivate:[AdminGuard] },
  { path: 'ventes', component: VentesComponent },
  { path: '**', redirectTo: '/authentification' }
  ];

