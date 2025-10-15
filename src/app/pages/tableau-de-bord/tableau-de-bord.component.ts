import { forkJoin } from 'rxjs';
import { Component, OnInit, inject } from '@angular/core';
import { CommonModule, CurrencyPipe, DatePipe } from '@angular/common';

// Importation des services
import { MedicamentsService } from '../../services/medicaments.service';
import { VentesService } from '../../services/ventes.service';

// Importion des modèles
import { Medicament } from '../../models/medicament.model';
import { Vente } from '../../models/vente.model';

@Component({
  selector: 'app-tableau-de-bord',
  standalone: true,
  imports: [
    CommonModule,
    CurrencyPipe,
    DatePipe
  ],
  templateUrl: './tableau-de-bord.component.html',
  styleUrls: ['./tableau-de-bord.component.scss']
})
export class TableauDeBordComponent implements OnInit {
  private medicamentsService = inject(MedicamentsService);
  private ventesService = inject(VentesService);

  medicamentsRupture: Medicament[] = [];
  chiffreAffairesJour: number = 0;
  nombreVentesJour: number = 0;
  isLoading: boolean = true;
  errorMessage: string = '';
  today: string = new Date().toISOString().split('T')[0];

  ngOnInit(): void {
    this.chargerDonnees();
  }

  chargerDonnees(): void {
    this.isLoading = true;
    this.errorMessage = '';

    const aujourdhui = this.today;

    console.log('🟡 Chargement tableau de bord - Date:', aujourdhui);

    
    forkJoin({
      medicaments: this.medicamentsService.getMedicaments(),
      ventes: this.ventesService.getVentes() 
    }).subscribe({
      next: ({ medicaments, ventes }) => {
        this.isLoading = false;

        console.log('🟢 Données reçues:', {
          medicaments: medicaments.length,
          ventes: ventes.length
        });

        
        this.medicamentsRupture = medicaments.filter((m: Medicament) =>
          m.quantite < (m.seuilAlerte || 10)
        );

        console.log('⚠️ Médicaments en alerte:', this.medicamentsRupture.length);

        
        const ventesDuJour: Vente[] = ventes.filter((v: Vente) => {
          
          let dateVente: string;
          
          if (v.date.includes('/')) {
            // Format de la date en DD/MM/YYYY
            const [day, month, year] = v.date.split('/');
            const fullYear = year.length === 2 ? `20${year}` : year;
            dateVente = `${fullYear}-${month.padStart(2, '0')}-${day.padStart(2, '0')}`;
          } else if (v.date.includes('-')) {
            
            dateVente = v.date;
          } else {
            
            dateVente = aujourdhui;
          }
          
          return dateVente === aujourdhui;
        });

        console.log('📊 Ventes du jour trouvées:', ventesDuJour);

       
        this.chiffreAffairesJour = ventesDuJour.reduce((total: number, vente: Vente) => {
          return total + (vente.montantTotal || 0);
        }, 0);

        this.nombreVentesJour = ventesDuJour.length;

        console.log('💰 Résultats finaux:', {
          chiffreAffaires: this.chiffreAffairesJour,
          nombreVentes: this.nombreVentesJour
        });
      },
      error: (err: Error) => {
        this.isLoading = false;
        this.errorMessage = "Erreur lors du chargement des données du tableau de bord";
        console.error("❌ Erreur tableau de bord:", err);
      }
    });
  }

  // Méthode pour rafraîchir les données
  rafraichir(): void {
    this.chargerDonnees();
  }
}