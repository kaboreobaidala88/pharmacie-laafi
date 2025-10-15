import { Component, Input, Output, EventEmitter, OnInit, OnChanges, SimpleChanges } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MedicamentsService } from '../../../services/medicaments.service';
import { Medicament } from '../../../models/medicament.model';

@Component({
  selector: 'app-medicine-list',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './medicine-list.component.html'
})
export class MedicineListComponent implements OnInit, OnChanges {
  @Input() medicaments: Medicament[] = [];
  @Output() editerMedicament = new EventEmitter<Medicament>();
  @Output() operationTerminee = new EventEmitter<void>();

  termeRecherche: string = '';
  medicamentsFiltres: Medicament[] = [];

  constructor(private medicamentsService: MedicamentsService) {} // ← AJOUTÉ

  ngOnInit(): void {
    this.medicamentsFiltres = this.medicaments;
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['medicaments']) {
      this.medicamentsFiltres = this.medicaments;
    }
  }

  filtrerMedicaments(): void {
    if (!this.termeRecherche) {
      this.medicamentsFiltres = this.medicaments;
    } else {
      this.medicamentsFiltres = this.medicaments.filter(medicament =>
        medicament.nom.toLowerCase().includes(this.termeRecherche.toLowerCase()) ||
        medicament.categorie.toLowerCase().includes(this.termeRecherche.toLowerCase())
      );
    }
  }

  reinitialiserRecherche(): void {
    this.termeRecherche = '';
    this.medicamentsFiltres = this.medicaments;
  }

  onModifier(medicament: Medicament): void {
    this.editerMedicament.emit(medicament);
  }

  onSupprimer(id: number): void {
    if (confirm('Êtes-vous sûr de vouloir supprimer ce médicament ?')) {
      this.medicamentsService.supprimerMedicament(id).subscribe({
        next: () => {
          this.operationTerminee.emit();
        },
        error: (error) => {
          console.error('Erreur lors de la suppression:', error);
        }
      });
    }
  }
}
