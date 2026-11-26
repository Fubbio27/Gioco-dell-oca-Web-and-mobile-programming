import { Component, OnInit } from '@angular/core'; /** component
è usato per definire un componente angular */
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common'; // per ngif e ngfor
import { RouterModule } from '@angular/router'; // routing nei template
import { IonicModule } from '@ionic/angular'; // per usare componenti ion come ion button
import { AuthService } from '../../services/auth.service';

@Component({  // decoratore component
  selector: 'app-header', // nome elemento html da usare nel template
  standalone: true,
  templateUrl: './header.component.html',
  styleUrls: ['./header.component.scss'],
  imports: [CommonModule, IonicModule, RouterModule]
})
export class HeaderComponent implements OnInit { /**
  export per fare in modo che la classe sia visibile al di fuoir del file */
  isLoggedIn = false; // variabile 
  public ongoingGameId: string | null = null;


 constructor(
  private router: Router, /** iniettp roter e authservoce come dipendenze
  è una depency injection ossia angular crea e fornisce automaticamente
  questi oggetti (Router e Authservice ) al tuo componente*/
  private auth: AuthService
) {
  // Ogni volta che cambia la route, aggiorno il pulsante “Torna in partita”
  this.router.events.subscribe(() => { /**
    router.events è un flusso che emette eventi ogni volta che avviene una navigazione
    , events è un osservabile di router, un osservabile è un canale
    di eventi che puoi ascoltare nel tempo, router emette evetni ogni volta cambia 
    qualcosa nella navigazione. uso subscribe per ascoltare questi eventi e reagire
    quindi ogni volta che angular cambia pagina (qualsiasi tipo di evento)
    controllo nel local storage se c'è una partita in corso. cosi il pulsante torta in partita
    appare solo quando cè una partita salvata */
    this.ongoingGameId = localStorage.getItem('ongoingGameId');
  });
}


  ngOnInit() {
    this.auth.isLoggedIn$.subscribe(status => { /** status è
      un boolean che segue isloggedin (implementato in authservice) */
      this.isLoggedIn = status;
    });

    // Verifica lo stato login iniziale
    this.auth.checkLogin();
  }

  isAuthenticated(): boolean {
    return this.isLoggedIn;
  }
  
  goToProfile() {
    this.router.navigate(['/area-personale']);
  }
  goHome() {
  this.router.navigate(['/home']);
}

  logout() {
    localStorage.removeItem('user_id');
    this.auth.logout();
    this.router.navigate(['/login']);
  }
  
  goToGame() {
  if (this.ongoingGameId) {
    this.router.navigate(['/partita', this.ongoingGameId]);
  }
}





}
