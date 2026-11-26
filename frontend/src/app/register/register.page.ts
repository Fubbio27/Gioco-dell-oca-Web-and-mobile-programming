import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonicModule } from '@ionic/angular';
import { HttpClient, HttpClientModule } from '@angular/common/http';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, FormsModule, IonicModule, HttpClientModule],
  templateUrl: './register.page.html',
  styleUrls: ['./register.page.scss'],
})
export class RegisterPage {
  username = '';
  password = '';
  errorMsg = '';
  successMsg = '';

  constructor(private http: HttpClient, private router: Router) {}

  register() {
    console.log('Password inserita:', this.password);
    //Validazione password
    if (this.password.length < 6) {
      this.errorMsg = 'La password deve contenere almeno 6 caratteri';
      this.successMsg = '';
      return;
    }
    if (!/[a-zA-Z]/.test(this.password)) {
      this.errorMsg = 'La password deve contenere almeno una lettera';
      this.successMsg = '';
      return;
    }
    if (!/[0-9]/.test(this.password)) {
      this.errorMsg = 'La password deve contenere almeno un numero';
      this.successMsg = '';
      return;
    }

    const body = {
      username: this.username,
      password: this.password,
    };

    this.http.post<any>('http://localhost:5100/register', body).subscribe({
      next: (res) => {
        console.log('Registrazione riuscita:', res);
        this.successMsg = 'Registrazione completata. Ora puoi accedere!';
        this.errorMsg = '';
        setTimeout(() => this.router.navigate(['/login']), 1500);
      },
      error: (err) => {
        console.error('Errore durante la registrazione', err);
        this.errorMsg = err?.error?.error || 'Errore durante la registrazione.';
        this.successMsg = '';
      },
    });
  }
}