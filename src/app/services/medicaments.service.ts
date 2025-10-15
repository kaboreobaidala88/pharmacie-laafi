// src/app/services/medicaments.service.ts
import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, catchError } from 'rxjs';
import { Medicament } from '../models/medicament.model';

@Injectable({
  providedIn: 'root'
})
export class MedicamentsService {
  private http = inject(HttpClient);
  private apiUrl = 'http://localhost:3000';

  getMedicaments(): Observable<Medicament[]> {
    return this.http.get<Medicament[]>(`${this.apiUrl}/medicaments`).pipe(
      catchError(error => {
        console.error('Erreur chargement médicaments:', error);
        return [];
      })
    );
  }

  getMedicament(id: number): Observable<Medicament> {
    return this.http.get<Medicament>(`${this.apiUrl}/medicaments/${id}`);
  }

  ajouterMedicament(medicament: Omit<Medicament, 'id'>): Observable<Medicament> {
    return this.http.post<Medicament>(`${this.apiUrl}/medicaments`, medicament);
  }

  modifierMedicament(id: number, medicament: Medicament): Observable<Medicament> {
    return this.http.put<Medicament>(`${this.apiUrl}/medicaments/${id}`, medicament);
  }

  supprimerMedicament(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/medicaments/${id}`);
  }

  mettreAJourQuantite(id: number, nouvelleQuantite: number): Observable<Medicament> {
    return this.http.patch<Medicament>(`${this.apiUrl}/medicaments/${id}`, {
      quantite: nouvelleQuantite
    });
  }
}