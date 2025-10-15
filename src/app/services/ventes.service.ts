// src/app/services/ventes.service.ts
import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, catchError, tap } from 'rxjs';
import { Vente } from '../models/vente.model';

@Injectable({
  providedIn: 'root'
})
export class VentesService {
  private http = inject(HttpClient);
  private apiUrl = 'http://localhost:3000';

  // GET - Récupérer toutes les ventes
  getVentes(): Observable<Vente[]> {
    return this.http.get<Vente[]>(`${this.apiUrl}/ventes`).pipe(
      catchError(error => {
        console.error('Erreur chargement ventes:', error);
        return [];
      })
    );
  }

  // POST - Ajouter une nouvelle vente (CORRECTION: ajouterVente → enregistrerVente)
  enregistrerVente(vente: Omit<Vente, 'id'>): Observable<Vente> {
    return this.http.post<Vente>(`${this.apiUrl}/ventes`, vente);
  }

  // GET - Ventes par date
  getVentesParDate(date: string): Observable<Vente[]> {
    return this.http.get<Vente[]>(`${this.apiUrl}/ventes?date=${date}`);
  }

  // GET - Ventes du jour
  getVentesDuJour(): Observable<Vente[]> {
    const today = new Date().toISOString().split('T')[0];
    return this.getVentesParDate(today);
  }
}