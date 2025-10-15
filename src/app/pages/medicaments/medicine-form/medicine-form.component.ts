import { Component, Input, Output, EventEmitter, OnInit, OnChanges, SimpleChanges } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MedicamentsService } from '../../../services/medicaments.service';
import { Medicament } from '../../../models/medicament.model';

@Component({
  selector: 'app-medicine-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './medicine-form.component.html',
  styleUrls: ['./medicine-form.component.scss'] // ← Changez en .scss ou supprimez si pas de fichier
})
export class MedicineFormComponent implements OnInit, OnChanges {
  @Input() medicament?: Medicament;
  @Output() operationTerminee = new EventEmitter<void>();

  medicamentForm!: FormGroup; // ← Doit s'appeler medicamentForm (pas formulaireMedicament)
  isEditing = false;
  isLoading = false;

  // Getter pour le titre dynamique
  get titreFormulaire(): string {
    return this.isEditing ? 'Modifier le Médicament' : 'Nouveau Médicament';
  }

  // Getter pour accéder facilement aux contrôles (remplace 'f')
  get f() {
    return this.medicamentForm.controls;
  }

  constructor(
    private fb: FormBuilder,
    private medicamentsService: MedicamentsService
  ) {}

  ngOnInit(): void {
    this.initialiserFormulaire();
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['medicament'] && this.medicamentForm) {
      this.chargerDonneesMedicament();
    }
  }

  initialiserFormulaire(): void {
    this.medicamentForm = this.fb.group({
      nom: ['', [Validators.required, Validators.minLength(2)]],
      categorie: ['', Validators.required],
      prix: [0, [Validators.required, Validators.min(1)]],
      quantite: [0, [Validators.required, Validators.min(0)]],
      dateExpiration: ['', Validators.required],
      seuilAlerte: [10, [Validators.required, Validators.min(1)]]
    });

    this.chargerDonneesMedicament();
  }

  chargerDonneesMedicament(): void {
    if (this.medicament) {
      this.isEditing = true;

      // Vérifier que dateExpiration existe et est valide
      const dateExpiration = this.medicament.dateExpiration
        ? new Date(this.medicament.dateExpiration)
        : new Date();

      const dateFormatee = dateExpiration.toISOString().split('T')[0];

      this.medicamentForm.patchValue({
        id: Number(this.medicament.id),
        nom: this.medicament.nom,
        categorie: this.medicament.categorie,
        prix: this.medicament.prix,
        quantite: this.medicament.quantite,
        dateExpiration: dateFormatee,
        seuilAlerte: this.medicament.seuilAlerte || 10 
      });
    } else {
      this.isEditing = false;
      
      const dateDefault = new Date();
      dateDefault.setFullYear(dateDefault.getFullYear() + 1);
      const dateFormatee = dateDefault.toISOString().split('T')[0];

      this.medicamentForm.patchValue({
        dateExpiration: dateFormatee
      });
    }
  }

  onSubmit(): void {
    if (this.medicamentForm.valid) {
      this.isLoading = true;

      const formData = this.medicamentForm.value;

    
      const medicamentData: any = {
        ...formData,
        dateExpiration: new Date(formData.dateExpiration)
      };

      if (this.isEditing && this.medicament) {
        
      this.medicamentsService.modifierMedicament(this.medicament.id, medicamentData)
          .subscribe({
            next: () => {
              console.log('Médicament modifié avec succès');
              this.isLoading = false;
              this.operationTerminee.emit();
            },
            error: (error) => {
              console.error('Erreur modification médicament:', error);
              this.isLoading = false;
            }
          });
      } else {
        
        this.medicamentsService.ajouterMedicament(medicamentData)
          .subscribe({
            next: () => {
              console.log('Médicament ajouté avec succès');
              this.isLoading = false;
              this.operationTerminee.emit();
            },
            error: (error) => {
              console.error('Erreur ajout médicament:', error);
              this.isLoading = false;
            }
          });
      }
    } else {

      Object.keys(this.medicamentForm.controls).forEach(key => {
        this.medicamentForm.get(key)?.markAsTouched();
      });
    }
  }

  onAnnuler(): void {
    this.operationTerminee.emit();
  }
}
