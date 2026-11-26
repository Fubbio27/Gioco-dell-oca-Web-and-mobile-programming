import { Component } from '@angular/core'; 
import { CommonModule } from '@angular/common'; 
import { FormsModule } from '@angular/forms'; 
import { IonicModule } from '@ionic/angular';
import { HttpClient, HttpClientModule } from '@angular/common/http'; 
import { Router } from '@angular/router'; 
import { AuthService } from '../services/auth.service';

@Component({
  selector: 'app-login', 
  standalone: true,
  imports: [CommonModule, FormsModule, IonicModule, HttpClientModule], 
  templateUrl: './crea-partita.page.html', 
  styleUrls: ['./crea-partita.page.scss'], 
})
export class CreaPartitaPage {
 
  vsCPU             = false; // true → si gioca contro CPU, false → multiplayer
  maxPlayers        = 2;     // Numero massimo di giocatori (solo se !vsCPU)
  maxCells          = 63;    // Numero di caselle del tabellone (tra 15 e 80)
  specialCellsMode: 'auto' | 'manual' = 'auto'; // Modalità per le caselle speciali
  numSpecialCells   = 5;     // Quante caselle speciali generare (se in modalità automatica)
  specialCellsInput = '';    
  message = '';             
  error   = '';             
  manualSpecialCells: { posizione: number; tipo: string; valore?: number }[] = []; /** array
  di oggetti per le caselle */
  newSpecialCell = { posizione: 0, tipo: '', valore: 1 }; /** array
  temporaneo per l input dei valori per una nuova casella */

  constructor( /**inietto i servizi, http per get e post, auth per recuperare l user id
    e router per cambiare pagina */
    private http: HttpClient,      
    private auth: AuthService,    
    private router: Router          
  ) {}
  

  creaPartita() {
    this.message = ''; 
    this.error   = ''; 

    // Validazione: numero caselle deve essere tra 15 e 80
    if (this.maxCells < 15 || this.maxCells > 80) {
      this.error = 'Il numero di caselle deve essere tra 15 e 80.';
      return; 
    }


    const body: any = {
      user_id:     this.auth.getUserId(), 
      vs_cpu:      this.vsCPU,
      max_cells:   this.maxCells,
      // Forzo il valore a 2 SE contro la CPU. In questo modo, il backend riconosce che la partita è completa e la imposta immediatamente in stato "ongoing", 
      max_players: this.vsCPU ? 2 : this.maxPlayers 
   
    };
      if (this.specialCellsMode === 'manual') { /** arrray delle caselle inserite */
        if (this.manualSpecialCells.length === 0) {
          this.error = 'Inserisci almeno una casella speciale valida.';
          return;
        }
        /** creo un oggetto vuoto cells, che sara una mappa dove la chiave
         * è la posizione della casella, mnetre il valore è un oggetto con il tipo
         * quindi forward, back, skip, e il numero di forward o back o skip.
         * adesso faccio un ciclo per ogni casella inserita, c è un oggetto
         * del tipo :posizione,tipo,valore. adesso inserisco la casella 
         * in cells, verificandone il tipo con gli if. il ! dopo valore è un 
         * non null assertion che dice che questo valore non sara mai null
         * 
         */
        const cells: Record<number, { type: string; value: number }> = {};
        for (let c of this.manualSpecialCells) {
          if (c.tipo === 'back' || c.tipo === 'forward') {
            cells[c.posizione] = { type: c.tipo, value: c.valore! };
          } else {
            cells[c.posizione] = { type: 'skip', value: 1 };
          }
        }
        body.cells = cells;  /** aggiunge la cella al body
        che verra inviata successivamente al backend */
      } else {
       if (this.specialCellsMode === 'auto') {
        if (this.numSpecialCells < 1 || this.numSpecialCells >= this.maxCells - 1) {
          this.error = `Numero celle speciali deve essere da 1 a ${this.maxCells - 2}.`;
          return;
  }
  body.num_cells = this.numSpecialCells; /** aggiunge il numero
  di caselle special al body */
}
      }
    
    this.http.post<any>('http://localhost:5100/create_game', body)
      .subscribe({
        next: res => {  /** trsmite subscribe ottteniamo l id della paritta dal server */
            const gameId = res.game_id;
            const maxPlayers = res.max_players  


      if (this.specialCellsMode === 'manual') { /** 2 post per registrare le caselle speciali */
        this.http.post<any>('http://localhost:5100/set_special_cells', {
          user_id: this.auth.getUserId(),
          game_id: gameId,
          cells: body.cells
        }).subscribe({
          next: () => console.log(' Celle speciali salvate'),
          error: err => console.error(' Errore salvataggio celle:', err)
        });
      }

          if (this.vsCPU) {
            // Se contro CPU vado direttamente alla pagina partita
            this.router.navigate(['/partita', res.game_id]);
          } else {
            // Se multiplayer vado alla lobby per aspettare altri
            this.router.navigate(
              ['/lobby', res.game_id],
             { queryParams: { maxPlayers } }
            ); 
          }
        },
        error: err => {

          console.error(err);
          this.error = 'Errore nella creazione della partita.';
        }
      });
  }

aggiungiSpecialCell() {
  const { posizione, tipo, valore } = this.newSpecialCell;

  if (!posizione || posizione < 2 || posizione >= this.maxCells) { // Controlla che la posizione sia definita ,sia maggiore di 1 (casella 1 non può essere speciale), sia inferiore al numero massimo di caselle (this.maxCells)
    this.error = 'Posizione non valida.';
    return;
  }

  if (!tipo) { //Se il tipo non è stato scelto (''), mostra errore.
    this.error = 'Specifica il tipo.';
    return;
  }

  if (tipo === 'back' || tipo === 'forward' ) {
  if (!valore || valore < 1 || valore > 3) {
    this.error = 'Il numero di caselle indietro deve essere tra 1 e 3.';
    return;
  }
}

  if (this.manualSpecialCells.some(c => c.posizione >= this.maxCells)) {
    this.error = `Le posizioni speciali devono essere inferiori a ${this.maxCells}.`;
    return;
  }

  if (this.manualSpecialCells.find(c => c.posizione === posizione)) { //Controlla se esiste già una casella con quella posizione nella lista
    this.error = 'Casella già aggiunta.';
    return;
  }

  this.manualSpecialCells.push({ posizione, tipo, valore });//Aggiunge la nuova casella alla lista, se tutte le validazioni sono andate a buon fine.
  //Resetta il form per permettere all’utente di inserire un’altra casella.
  this.error = ''; //Pulisce eventuali messaggi di errore mostrati prima.
}

rimuoviSpecialCell(casella: any) {
  /** con questa funzione creo un nuovo array tramite il meotodo filter
   * che crea un nuovo array mantentendo gli elementi per cui la condizione è vera
   * c rappresenta ogni casella gia presente,e la condizione dice di mantenere
   * le celle c che sono diverse dalla casella selezionata
   */
  this.manualSpecialCells = this.manualSpecialCells.filter(c => c !== casella);
}
CambioModalita() {
  if (this.specialCellsMode === 'auto') {
    this.manualSpecialCells = []; // Svuota le caselle manuali
    this.newSpecialCell = { posizione: 0, tipo: '', valore: 1 }; // Resetta input
  }
}

}
