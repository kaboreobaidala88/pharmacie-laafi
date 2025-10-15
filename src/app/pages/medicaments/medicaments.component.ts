import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MedicamentsService } from '../../services/medicaments.service';
import { Medicament } from '../../models/medicament.model';

@Component({
  selector: 'app-medicaments',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './medicaments.component.html',
  styleUrls: ['./medicaments.component.scss']
})
export class MedicamentsComponent implements OnInit {
  private medicamentsService = inject(MedicamentsService);

  medicaments = signal<Medicament[]>([]);
  recherche = signal<string>('');
  afficherForm = signal<boolean>(false);
  medicamentEdit = signal<Medicament | null>(null);

  nouveauMedicament = {
    nom: '',
    categorie: '',
    prix: 0,
    quantite: 0,
    dateExpiration: '',
    seuilAlerte: 10
  };

  ngOnInit(): void {
    this.chargerMedicaments();
  }

  chargerMedicaments(): void {
    this.medicamentsService.getMedicaments().subscribe({
      next: (medicaments) => {
        console.log('Médicaments chargés:', medicaments);
        this.medicaments.set(medicaments);
      },
      error: (error) => console.error('Erreur:', error)
    });
  }

  medicamentsFiltres(): Medicament[] {
    const searchTerm = this.recherche().toLowerCase();
    if (!searchTerm) return this.medicaments();

    return this.medicaments().filter(medicament =>
      medicament.nom.toLowerCase().includes(searchTerm) ||
      medicament.categorie.toLowerCase().includes(searchTerm)
    );
  }

  ajouterMedicament(): void {
    if (this.validerFormulaire()) {
      const medicamentAAjouter: Omit<Medicament, 'id'> = {
        nom: this.nouveauMedicament.nom,
        categorie: this.nouveauMedicament.categorie,
        prix: this.nouveauMedicament.prix,
        quantite: this.nouveauMedicament.quantite,
        dateExpiration: this.nouveauMedicament.dateExpiration,
        seuilAlerte: this.nouveauMedicament.seuilAlerte
      };

      this.medicamentsService.ajouterMedicament(medicamentAAjouter).subscribe({
        next: (medicament) => {
          this.medicaments.update(meds => [...meds, medicament]);
          this.reinitialiserFormulaire();
          this.afficherForm.set(false);
        },
        error: (error) => console.error('Erreur ajout:', error)
      });
    }
  }

  editerMedicament(medicament: Medicament): void {
    this.medicamentEdit.set({...medicament});


    const dateExpiration = medicament.dateExpiration ?
      String(medicament.dateExpiration) : '';

    this.nouveauMedicament = {
      nom: medicament.nom,
      categorie: medicament.categorie,
      prix: medicament.prix,
      quantite: medicament.quantite,
      dateExpiration: dateExpiration,
      seuilAlerte: medicament.seuilAlerte || 10
    };
    this.afficherForm.set(true);
  }

  modifierMedicament(): void {
    if (this.medicamentEdit() && this.validerFormulaire()) {
      const medicamentModifie: Medicament = {
        id: this.medicamentEdit()!.id,
        nom: this.nouveauMedicament.nom,
        categorie: this.nouveauMedicament.categorie,
        prix: this.nouveauMedicament.prix,
        quantite: this.nouveauMedicament.quantite,
        dateExpiration: this.nouveauMedicament.dateExpiration,
        seuilAlerte: this.nouveauMedicament.seuilAlerte
      };

      this.medicamentsService.modifierMedicament(this.medicamentEdit()!.id, medicamentModifie).subscribe({
        next: (medicament) => {
          this.medicaments.update(meds =>
            meds.map(m => m.id === medicament.id ? medicament : m)
          );
          this.reinitialiserFormulaire();
          this.afficherForm.set(false);
        },
        error: (error) => console.error('Erreur modification:', error)
      });
    }
  }

  supprimerMedicament(id: number): void {
    if (confirm('Êtes-vous sûr de vouloir supprimer ce médicament ?')) {
      this.medicamentsService.supprimerMedicament(id).subscribe({
        next: () => {
          this.medicaments.update(meds => meds.filter(m => m.id !== id));
        },
        error: (error) => console.error('Erreur suppression:', error)
      });
    }
  }

  afficherFormulaire(): void {
    this.reinitialiserFormulaire();
    this.afficherForm.set(true);
  }

  annulerFormulaire(): void {
    this.reinitialiserFormulaire();
    this.afficherForm.set(false);
  }

  private validerFormulaire(): boolean {
    return this.nouveauMedicament.nom.trim() !== '' &&
           this.nouveauMedicament.categorie.trim() !== '' &&
           this.nouveauMedicament.prix > 0 &&
           this.nouveauMedicament.quantite >= 0;
  }

  private reinitialiserFormulaire(): void {
    this.nouveauMedicament = {
      nom: '',
      categorie: '',
      prix: 0,
      quantite: 0,
      dateExpiration: '',
      seuilAlerte: 10
    };
    this.medicamentEdit.set(null);
  }

  reinitialiserRecherche(): void {
    this.recherche.set('');
  }
}
