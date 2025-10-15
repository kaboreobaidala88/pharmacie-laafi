import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { AuthentificationService } from '../../services/authentification.service';

interface LienNavigation {
  path: string;
  label: string;
}

@Component({
  selector: 'app-navigation',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule
  ],
  templateUrl: './navigation.component.html',
  styleUrls: ['./navigation.component.scss']
})
export class NavigationComponent {
  
  liens: LienNavigation[] = [
    { path: '/tableau-de-bord', label: 'Tableau de Bord' },
    { path: '/medicaments', label: 'Médicaments' },
    { path: '/ventes', label: 'Ventes' }
  ];

  constructor(private authService: AuthentificationService) {}

  estConnecte(): boolean {
    return this.authService.estConnecte();
  }

  deconnexion(): void {
    this.authService.deconnexion();
  }
}