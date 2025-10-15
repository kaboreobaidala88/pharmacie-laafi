import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { AuthentificationService } from '../../services/authentification.service';

@Component({
  selector: 'app-authentification',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './authentification.component.html',
  styleUrls: ['./authentification.component.scss']
})
export class AuthentificationComponent implements OnInit {
  private fb = inject(FormBuilder);
  private authService = inject(AuthentificationService);
  private router = inject(Router);

  loginForm!: FormGroup;
  errorMessage: string | null = null;
  isLoading: boolean = false;

  ngOnInit(): void {
    this.loginForm = this.fb.group({
      username: ['', Validators.required],
      password: ['', Validators.required]
    });
  }

  onSubmit(): void {
    if (this.loginForm.valid) {
      this.errorMessage = null;
      this.isLoading = true;

      const { username, password } = this.loginForm.value;

      //  page de connexion
      this.authService.connexion(username, password).subscribe({
        next: (reponse) => {
          this.isLoading = false;
          console.log('Connexion réussie', reponse);

          this.router.navigate(['/tableau-de-bord']);
        },
        error: (error) => {
          this.isLoading = false;
          this.errorMessage = "Nom d'utilisateur ou mot de passe incorrect.";
          console.error('Erreur de connexion', error);
        }
      });
    }
  }
}
