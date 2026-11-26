import { Component, OnDestroy, } from '@angular/core';  
import { CommonModule } from '@angular/common';         
import { IonicModule, AlertController } from '@ionic/angular';         
import { HttpClientModule, HttpClient } from '@angular/common/http';
import { ActivatedRoute, Router } from '@angular/router'; 
import { interval, Subscription, timer } from 'rxjs';             // interval per polling, Subscription per gestire l'unsubscribe

@Component({
  selector: 'app-lobby',       
  standalone: true,            
  imports: [CommonModule, IonicModule, HttpClientModule], 
  templateUrl: './lobby.page.html',// File HTML associato
  styleUrls: ['./lobby.page.scss'],// File SCSS associato
})
export class LobbyPage implements OnDestroy { // Implementa OnDestroy per pulire il polling
  /** polling è una tecnica iln cui il client interroga rupetutamente il server a intervalli regolari
   * per eventuali cambiamenti dei dati
   */
  public countdown: number | null = null;   
  gameId: string;       // ID della partita corrente, ricavato dalla rotta
  currentPlayers = 0;   // Contatore dei giocatori attualmente connessi
  maxPlayers!: number;       // Numero massimo di giocatori attesi nella lobby con ! indico
  // a ts che non lho inizializzato ma lo faro a breve
  status = '';          // Stato della partita ('waiting' o 'ongoing')
  private pollSub: Subscription; // Subscription del polling, da chiudere in ngOnDestroy

  constructor(
    private http: HttpClient,       
    private route: ActivatedRoute,  
    private router: Router          
  ) {
    // Leggo UNA SOLA VOLTA i params
    this.route.queryParamMap.subscribe(params => { /** query param è un observable
      che emette valori ogni volta che cambiano i paramentri nella query string
      params è una mappa di tipo map che contiene i query params
      posso passare i parametri quando navigo nell'url, in 2 modi: parametri di oercorso es /parametro
      oppure con parametri di query es /lobby/abc?1234 */
      const mp = params.get('maxPlayers'); // Paramaetro passato da crea-partite 
      this.maxPlayers = mp !== null ? +mp : 0; // +mp converte la stringa in numero
    });
    // Leggo subito lo stato
    this.gameId = this.route.snapshot.paramMap.get('id')!;
    this.checkLobby();
    // Avvia un polling ogni secondo per aggiornare lo stato della lobby
    this.pollSub = interval(1000).subscribe(() => this.checkLobby());/** interval
    crea un observable che emette valori ogni secondo , ogni volta che viene emesso un valore 
    viene chiamata la funzione check lobby */

    // Esegui un controllo immediato senza attendere il primo tick
    this.checkLobby();
  }

  private checkLobby() {
    this.http
      .get<any>(`http://localhost:5100/game_state/${this.gameId}`) // Chiamata al backend per lo stato della partita
      .subscribe({
        next: res => {
          const g = res.game;                // Estrae l'oggetto 'game' dalla risposta JSON
          this.currentPlayers = g.players.length; // Conta i giocatori nella lobby
          this.status = g.status;                 // Stato attuale ('waiting' o 'ongoing')

        if (this.status === 'ongoing') {
             this.router.navigate(['/partita', this.gameId]);
          }  
         
        },
        error: err => {
          // In caso di errore HTTP, logga su console ma non interrompe il polling
          console.error('Errore lobby:', err);
        }
      });
  }

  ngOnDestroy() {
    // Annulla l'iscrizione al polling quando la pagina viene distrutta
    this.pollSub.unsubscribe();
  }
}
