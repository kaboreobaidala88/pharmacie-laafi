import { Component, OnInit, Output, EventEmitter, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { switchMap } from 'rxjs/operators';

import { VentesService } from '../../../services/ventes.service';
import { Medicament } from '../../../models/medicament.model';
import { Vente } from '../../../models/vente.model';
import { MedicamentsService } from '../../../services/medicaments.service';

@Component({
  selector: 'app-ventes-form',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule
  ],
  templateUrl: './ventes-form.component.html',
  styleUrls: ['./ventes-form.component.scss']
})
export class VentesFormComponent implements OnInit {
  @Output() venteSoumise = new EventEmitter<void>();
  @Output() annulation = new EventEmitter<void>();

  private fb = inject(FormBuilder);
  private ventesService = inject(VentesService);
  private medicamentsService = inject(MedicamentsService);

  formulaireVente: FormGroup;
  medicamentsDisponibles: Medicament[] = [];
  medicamentSelectionne: Medicament | null = null;
  messageErreur = signal<string | null>(null);
  isLoading: boolean = false;

  constructor() {
    this.formulaireVente = this.fb.group({
      medicamentId: [null, Validators.required],
      quantite: [1, [Validators.required, Validators.min(1)]]
    });
  }

  ngOnInit(): void {
    this.chargerMedicaments();
    this.ecouterChangementsFormulaire();
  }

  // cette partie permet d'accéder facilement aux contrôles du formulaire
  get controles() {
    return this.formulaireVente.controls;
  }

  private chargerMedicaments(): void {
    this.medicamentsService.getMedicaments().subscribe({
      next: (data: Medicament[]) => {
        this.medicamentsDisponibles = data;
      },
      error: (error) => {
        console.error('Erreur chargement médicaments:', error);
        this.messageErreur.set('Erreur lors du chargement des médicaments');
      }
    });
  }

  private ecouterChangementsFormulaire(): void {
    this.formulaireVente.get('medicamentId')?.valueChanges.subscribe((id: string) => {
      const medicamentId = Number(id);
      const medicament = this.medicamentsDisponibles.find((m: Medicament) => m.id.toString() ===id) || null;
      this.medicamentSelectionne = medicament;
      this.verifierStock();
    });

    this.formulaireVente.get('quantite')?.valueChanges.subscribe(() => {
      this.verifierStock();
    });
  }

  getStockRestant(): number {
    if (!this.medicamentSelectionne) return 0;
    const quantiteVendue: number = this.formulaireVente.get('quantite')?.value || 0;
    return this.medicamentSelectionne.quantite - quantiteVendue;
  }

  getPrixTotal(): number {
    if (!this.medicamentSelectionne) return 0;
    const quantite: number = this.formulaireVente.get('quantite')?.value || 0;
    return this.medicamentSelectionne.prix * quantite;
  }

  verifierStock(): void {
    this.messageErreur.set(null);
    const quantiteDemandee: number = this.formulaireVente.get('quantite')?.value || 0;

    if (this.medicamentSelectionne && quantiteDemandee > this.medicamentSelectionne.quantite) {
      this.messageErreur.set(`Stock insuffisant. Seules ${this.medicamentSelectionne.quantite} unités sont disponibles.`);
      this.formulaireVente.get('quantite')?.setErrors({ stockInsuffisant: true });
    } else if (this.formulaireVente.get('quantite')?.hasError('stockInsuffisant')) {
      this.formulaireVente.get('quantite')?.setErrors(null);
    }
  }

  onSubmit(): void {
    if (this.formulaireVente.valid) {
      this.isLoading = true;
      const formValue = this.formulaireVente.value;
      const medicamentId = formValue.medicamentId;
      const quantite = formValue.quantite;


      this.medicamentsService.getMedicament(Number(medicamentId)).subscribe({
        next: (medicament) => {
          if (medicament.quantite >= quantite) {

            const nouvelleVente: Omit<Vente, 'id'> = {
              medicamentId: Number(medicamentId),
              medicamentNom: medicament.nom,
              quantite: quantite,
              prixUnitaire: medicament.prix,
              montantTotal: medicament.prix * quantite,
              date: new Date().toISOString().split('T')[0]
            };


            this.ventesService.enregistrerVente(nouvelleVente).pipe(
              switchMap(vente =>
                this.medicamentsService.mettreAJourQuantite(
                  Number(medicamentId),
                  medicament.quantite - quantite
                )
              )
            ).subscribe({
              next: () => {
                console.log('✅ Vente enregistrée et stock mis à jour');
                this.venteSoumise.emit();
                this.formulaireVente.reset();
                this.isLoading = false;
                this.messageErreur.set(null);
              },
              error: (error) => {
                console.error('❌ Erreur:', error);
                this.messageErreur.set('Erreur lors de l\'enregistrement');
                this.isLoading = false;
              }
            });
          } else {
            this.messageErreur.set('Stock insuffisant');
            this.isLoading = false;
          }
        },
        error: (error) => {
          console.error('❌ Erreur chargement médicament:', error);
          this.messageErreur.set('Médicament non trouvé');
          this.isLoading = false;
        }
      });
    } else {

      this.formulaireVente.markAllAsTouched();
    }
  }

  onAnnuler(): void {
    this.annulation.emit();
    this.formulaireVente.reset();
    this.messageErreur.set(null);
  }
}
