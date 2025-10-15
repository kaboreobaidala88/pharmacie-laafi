// src/app/services/statistiques.service.ts
import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map, catchError } from 'rxjs';
import { Vente } from '../models/vente.model';

@Injectable({
  providedIn: 'root'
})
export class StatistiquesService {
  private http = inject(HttpClient);
  private apiUrl = 'http://localhost:3000';

  getChiffreAffairesJour(): Observable<number> {
    const today = new Date().toISOString().split('T')[0];
    console.log('📅 Date du jour pour CA:', today);
    
    return this.http.get<Vente[]>(`${this.apiUrl}/ventes`).pipe(
      map(ventes => {
        const ventesDuJour = ventes.filter(vente => vente.date === today);
        const chiffreAffaires = ventesDuJour.reduce((total, vente) => total + vente.montantTotal, 0);
        console.log('💰 Chiffre affaires calculé:', chiffreAffaires, 'sur', ventesDuJour.length, 'ventes');
        return chiffreAffaires;
      }),
      catchError(error => {
        console.error('Erreur calcul CA:', error);
        return [0];
      })
    );
  }

  getNombreVentesJour(): Observable<number> {
    const today = new Date().toISOString().split('T')[0];
    console.log('📅 Date du jour pour ventes:', today);
    
    return this.http.get<Vente[]>(`${this.apiUrl}/ventes`).pipe(
      map(ventes => {
        const ventesDuJour = ventes.filter(vente => vente.date === today);
        console.log('📊 Nombre ventes du jour:', ventesDuJour.length);
        return ventesDuJour.length;
      }),
      catchError(error => {
        console.error('Erreur calcul ventes:', error);
        return [0];
      })
    );
  }

  getMedicamentsFaibleStock(): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}/medicaments`).pipe(
      map(medicaments => medicaments.filter(m => m.quantite < 10)),
      catchError(error => {
        console.error('Erreur médicaments faible stock:', error);
        return [];
      })
    );
  }
}