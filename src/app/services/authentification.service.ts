import { Injectable } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { BehaviorSubject, Observable, throwError, of } from 'rxjs';
import { catchError, tap } from 'rxjs/operators';

interface Utilisateur {
  email: string;
  nom: string;
  role: 'admin' | 'utilisateur';
}

interface ReponseAuth {
  token: string;
  utilisateur: Utilisateur;
}

@Injectable({
  providedIn: 'root'
})
export class AuthentificationService {
  private apiUrl = 'http://localhost:3000/utilisateurs';
  private tokenKey = 'token_auth';
  private estConnecteSubject = new BehaviorSubject<boolean>(this.hasToken());
  private utilisateurSubject = new BehaviorSubject<Utilisateur | null>(this.getUserFromStorage());

  constructor(private http: HttpClient) {}

  connexion(email: string, password: string): Observable<any> {
    // Simulation des utilisateurs
    let utilisateur: Utilisateur;

    if (email === 'admin' && password === 'admin') {
      utilisateur = { email, nom: 'Administrateur', role: 'admin' };
    } else if (email === 'user' && password === 'user') {
      utilisateur = { email, nom: 'Utilisateur Standard', role: 'utilisateur' };
    } else {
      return throwError(() => new Error('Identifiants incorrects'));
    }

    // Simulation de token
    const token = 'token-simule-' + utilisateur.role;
    
    localStorage.setItem(this.tokenKey, token);
    localStorage.setItem('user', JSON.stringify(utilisateur));
    
    this.estConnecteSubject.next(true);
    this.utilisateurSubject.next(utilisateur);
    
    return of({ token, utilisateur });
  }

  deconnexion(): void {
    localStorage.removeItem(this.tokenKey);
    localStorage.removeItem('user');
    this.estConnecteSubject.next(false);
    this.utilisateurSubject.next(null);
  }

  estConnecte(): boolean {
    return this.estConnecteSubject.value;
  }

  estAdmin(): boolean {
    const user = this.getUser();
    return user?.role === 'admin';
  }

  getUser(): Utilisateur | null {
    return this.utilisateurSubject.value;
  }

  getToken(): string | null {
    return localStorage.getItem(this.tokenKey);
  }

  private hasToken(): boolean {
    return !!localStorage.getItem(this.tokenKey);
  }

  private getUserFromStorage(): Utilisateur | null {
    const userStr = localStorage.getItem('user');
    return userStr ? JSON.parse(userStr) : null;
  }

  private handleError(error: HttpErrorResponse): Observable<never> {
    let messageErreur = 'Une erreur est survenue';
    
    if (error.error instanceof ErrorEvent) {
      messageErreur = `Erreur: ${error.error.message}`;
    } else {
      messageErreur = `Erreur ${error.status}: ${error.message}`;
    }
    
    return throwError(() => new Error(messageErreur));
  }
}