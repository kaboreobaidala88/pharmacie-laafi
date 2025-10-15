import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule } from '@angular/forms';
import { VentesFormComponent } from './ventes-form/ventes-form.component';
import { VentesListComponent } from './ventes-list/ventes-list.component';

@Component({
  selector: 'app-ventes',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    VentesFormComponent,
    VentesListComponent
  ],
  templateUrl: './ventes.component.html',
  styleUrls: ['./ventes.component.scss']
})

export class VentesComponent implements OnInit {
  modeAffichage: string = 'formulaire';
  showSuccessMessage: boolean = false;
  showCancelMessage: boolean = false;

  constructor() { }

  ngOnInit(): void {
    // Initialisation
  }

  changerAffichage(mode: string): void {
    this.modeAffichage = mode;
    this.showSuccessMessage = false;
    this.showCancelMessage = false;
  }

  venteEnregistree(): void {
    console.log("Vente enregistrée - rechargement de la liste...");
    this.showSuccessMessage = true;
    this.showCancelMessage = false;

    setTimeout(() => {
      this.showSuccessMessage = false;
    }, 5000);

    this.chargerNouvelleListe();
  }

  onAnnulationVente(): void {
    console.log("Vente annulée par l'utilisateur");
    this.showCancelMessage = true;
    this.showSuccessMessage = false;

    setTimeout(() => {
      this.showCancelMessage = false;
    }, 3000);
  }

  chargerNouvelleListe(): void {
    console.log("Rechargement de la liste des ventes nécessaire...");
  }

  definirVentePourModification(venteId: number): void {
    console.log(`Définir la vente ID ${venteId} dans le formulaire pour modification.`);
    this.modeAffichage = 'formulaire';
  }
}
