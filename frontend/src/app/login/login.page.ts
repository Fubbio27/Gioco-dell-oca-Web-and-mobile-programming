import { Component } from '@angular/core';                       // Decoratore per definire un componente Angular
import { CommonModule } from '@angular/common';                   // Modulo con direttive comuni (*ngIf, *ngFor...)
import { FormsModule } from '@angular/forms';                     // Modulo per il two-way binding con [(ngModel)]
import { IonicModule } from '@ionic/angular';                     // Modulo che include componenti Ionic (ion-input, ion-button...)
import { HttpClient, HttpClientModule } from '@angular/common/http'; // HttpClient per chiamate HTTP, HttpClientModule per template
import { Router } from '@angular/router';                         // Router per navigazione tra pagine
import { AuthService } from '../services/auth.service';          // Servizio custom per logica di autenticazione (e conservazione user_id)

@Component({
  selector: 'app-login',                                         // Nome del tag HTML del componente
  standalone: true,                                             // Componente standalone (non serve un NgModule)
  imports: [CommonModule, FormsModule, IonicModule, HttpClientModule], // Moduli importati usati nel template
  templateUrl: './login.page.html',                              // File HTML del template associato
  styleUrls: ['./login.page.scss'],                              // File SCSS associato
})
export class LoginPage {
  // === Variabili legate al form ===
  username = '';       // Modello per l'input username
  password = '';       // Modello per l'input password
  errorMsg = '';       // Messaggio di errore da visualizzare in caso di login fallito

  // Costruttore: iniettiamo HttpClient per chiamate API, Router per navigazione, AuthService per gestire stato login
  constructor(
    private http: HttpClient,
    private router: Router,
    private authService: AuthService 
  ) {}

  // Metodo chiamato al click del pulsante "Login"
  login() {
    // Preparo il payload con username e password
    const payload = {
      username: this.username,
      password: this.password
    };

    // Eseguo POST su /login del backend Flask
    this.http.post<any>('http://localhost:5100/login', payload).subscribe({
      next: (res) => {
        console.log('Login success:', res);        // Log in console per debug
        const userId = res.user_id;               // Estraggo user_id dalla risposta

        localStorage.setItem('user_id', userId); // Salvo user_id in localStorage per persistenza
        this.authService.login(userId);          // Comunico ad AuthService che l'utente ha eseguito il login
        this.router.navigate(['/home']);         // Navigo alla pagina home dell'app
      },
      error: (err) => {
        console.error('Login failed', err);      // Log dell'errore
        this.errorMsg = 'Credenziali non valide'; // Imposto messaggio di errore da mostrare all'utente
      }
    });
  }
}