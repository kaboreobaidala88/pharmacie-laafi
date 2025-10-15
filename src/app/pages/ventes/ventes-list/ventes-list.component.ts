import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { VentesService } from '../../../services/ventes.service';
import { MedicamentsService } from '../../../services/medicaments.service';
import { Vente } from '../../../models/vente.model';
import { Medicament } from '../../../models/medicament.model';

interface VenteDetaillee {
  date: string;
  nomMedicament: string;
  quantite: number;
  prixUnitaire: number;
  montantTotal: number;
}

@Component({
  selector: 'app-ventes-list',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './ventes-list.component.html',
  styleUrls: ['./ventes-list.component.scss']
})
export class VentesListComponent implements OnInit {
  private ventesService = inject(VentesService);
  private medicamentsService = inject(MedicamentsService);

  ventes: Vente[] = [];
  medicaments: Medicament[] = [];
  ventesDetailles: VenteDetaillee[] = [];
  isLoading = true;

  ngOnInit(): void {
    this.chargerDonnees();
  }

  chargerDonnees(): void {
  
    this.ventesService.getVentes().subscribe({
      next: (ventes) => {
        this.ventes = ventes;
        this.chargerMedicamentsPourVentes();
      },
      error: (error) => {
        console.error('Erreur chargement ventes:', error);
        this.isLoading = false;
      }
    });
  }

  private chargerMedicamentsPourVentes(): void {
    this.medicamentsService.getMedicaments().subscribe({
      next: (medicaments) => {
        this.medicaments = medicaments;
        this.preparerVentesDetaillees();
        this.isLoading = false;
      },
      error: (error) => {
        console.error('Erreur chargement médicaments:', error);
        this.isLoading = false;
      }
    });
  }

  private preparerVentesDetaillees(): void {
    this.ventesDetailles = this.ventes.map(vente => {
      
      const medicament = this.medicaments.find(m => m.nom === vente.medicamentNom);
      const nomMedicament = medicament ? medicament.nom : 'Médicament inconnu';

      return {
        date: vente.date,
        nomMedicament: nomMedicament,
        quantite: vente.quantite,
        prixUnitaire: vente.prixUnitaire,
        montantTotal: vente.montantTotal
      };
    });


    this.ventesDetailles.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }


  calculerTotalGeneral(): number {
    return this.ventesDetailles.reduce((total, vente) => total + vente.montantTotal, 0);
  }


  getNombreTotalVentes(): number {
    return this.ventesDetailles.length;
  }


  getVentePlusRecente(): string {
    if (this.ventesDetailles.length === 0) return 'Aucune vente';

    const dates = this.ventesDetailles.map(v => new Date(v.date));
    const plusRecente = new Date(Math.max(...dates.map(d => d.getTime())));
    return plusRecente.toLocaleDateString('fr-FR');
  }
}
