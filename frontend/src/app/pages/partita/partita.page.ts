import { Component, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { IonicModule } from '@ionic/angular';
import { HttpClientModule, HttpClient } from '@angular/common/http';
import { Router, ActivatedRoute } from '@angular/router';
import { AuthService } from 'src/app/services/auth.service';
import { interval, Subscription } from 'rxjs';
import { finalize } from 'rxjs/operators';

@Component({
  selector: 'app-partita',
  standalone: true,
  imports: [CommonModule, IonicModule, HttpClientModule],
  templateUrl: './partita.page.html',
  styleUrls: ['./partita.page.scss'],
})
export class PartitaPage implements OnDestroy {

  gameId!: string;
  game: any = null;
  private playerColors: Record<string, string> = {}; /** mappa 
  che assegna un colore ad ogni gicatore */
  private availableColors = [
    '#e74c3c', '#3498db', '#2ecc71', '#f1c40f'
  ];
  boardIndices: number[] = []; /** array per disegnare il tabellone */
  specialCells: Record<number, { type: string; value: number }> = {};
  playersByPos: Record<number, string[]> = {};
  backMessage = '';
  forwardMessage = '';
  loading = false;
  toastMsg = '';
  esitoFinale: string = '';               //  Messaggio di fine partita
  private esitoMostrato = false;          //  Flag per non mostrare due volte

  previousPosition: number = 0;
  movementDelta: number = 0;
  lastDice?: number;
  lastPosition?: number;
  disableRoll = false;

  private pollSub!: Subscription;

  constructor(
    private http: HttpClient,
    public auth: AuthService,
    private router: Router,
    private route: ActivatedRoute
  ) {}

  getPlayerColor(uid: string): string {
    if (!this.playerColors[uid]) {
      const color = this.availableColors.shift() || '#95a5a6';
      this.playerColors[uid] = color;
    }
    return this.playerColors[uid];
  }

  ionViewWillEnter() { /** è un life cicle hook che viene eseguito ogni volta che la pagina
    sta per essere mostrata */
    this.gameId = this.route.snapshot.paramMap.get('id')!;/** legge gameid
    dall url */
    this.loadState(); // carica lo stato della partita,giocaotri,posizioni..
    this.pollSub = interval(1000).subscribe(() => this.loadState());
  }/** chiama ogni secondo load state */

  ngOnDestroy() {
    this.pollSub?.unsubscribe();
  }

  private loadState() {
    if (this.loading) return; /** serve a evitare richieste multiple allo stesso tempo
    loading a true per bloccare ulteriori richieste */
    this.loading = true;

    this.http
      .get<any>(`http://localhost:5100/game_state/${this.gameId}`)
      .pipe(finalize(() => (this.loading = false))) /**quando la get finisce
      imposta this loading a false */
      .subscribe({
        next: res => {
          this.game = res.game; /** res game contiene lo stato della partita */
          if (this.game.status === 'ongoing') {
            localStorage.setItem('ongoingGameId', this.gameId);
          } else if (this.game.status === 'finished') {
            localStorage.removeItem('ongoingGameId');
          }
          this.boardIndices = Array.from(
            { length: this.game.max_cells + 1},
            (_, i) => i 
          ); /** array da 0 a max cells per visualizzare le celle del tabellone */

          this.specialCells = this.game.special_cells || {};
          this.indexPlayers(this.game.players);
          this.resolveUserNames(this.game.players);

          // Gestione messaggio vittoria  DA RIVEDERE
          if (this.game.status === 'finished' && this.game.winner) {
          if (!this.esitoMostrato) {
            const currentUserId = this.auth.getUserId(); /** recupera id dell uente logggato */
            const winner = this.game.players.find((p: any) => p.user_id === this.game.winner); /** cerca il
            giocatore vincitore nella lista di tutti igiocatori, find restituisce l intero oggetto
            giocatore */

            if (this.game.winner === currentUserId) {
              this.esitoFinale = 'Hai vinto la partita!';
            } else if (winner?.is_cpu) {
              this.esitoFinale = 'Ha vinto la CPU!';
            } else {
              const winnerName = this.auth.getUsernameCache()[this.game.winner] || 'un altro giocatore';
              this.esitoFinale = `${winnerName} ha vinto la partita.`;
            }

            this.esitoMostrato = true;
          }
        }


          // Vincitore in ultima cella 
          if (this.game.status === 'finished' && this.game.winner) {
            const endPos = this.game.max_cells; // ottiene posizione finale tabellone
            for (const posStr of Object.keys(this.playersByPos)) { /**scorre tutte
              le posizioni del tabellone che hanno giocaatori sopra, le chiavi sono stringhe */
              const pos = +posStr; // converte stringa in numero
              this.playersByPos[pos] = this.playersByPos[pos].filter(
                uid => uid !== this.game.winner /** rimuove vincitore da qualsiasi posizione
                cosi da poterlo inseiere nell ultima cella */
              );
            }
            this.playersByPos[endPos] = this.playersByPos[endPos] || []; /** creo array
            per cella finale, per poterci mettere i giocatori */
            if (!this.playersByPos[endPos].includes(this.game.winner)) {
              this.playersByPos[endPos].push(this.game.winner); //** aggiunge giocatore
              // alla cella finale */
            }
          }

          if (this.game.current_turn === this.auth.getUserId()) {
            this.disableRoll = false;
          }

          if (res.dice !== undefined) { /** re.dice è il valore del dado */
            this.lastDice = res.dice;
            this.lastPosition = res.new_position;
          }
          if (res.dice !== undefined) {
      this.lastDice = res.dice;
      this.lastPosition = res.new_position;
    }

  
    // Se è il turno della CPU, fai partire il suo turno automaticamente
    const currentPlayer = this.game.players.find((p: any) => p.user_id === this.game.current_turn); /** scorre tra i giocatori
    per vedere chi ha il turno */
    if (currentPlayer?.is_cpu) {
      this.disableRoll = true;
      setTimeout(() => {
        this.http
          .post<any>(`http://localhost:5100/roll_dice`, {
            user_id: currentPlayer.user_id,
            game_id: this.gameId,
          })
          .subscribe({
            next: cpuRes => {
              console.log('CPU ha tirato:', cpuRes.dice, '→ nuova pos:', cpuRes.new_position);
              this.loadState(); // chimata per aggiornare la pagina da far vedere all 'utente
            },
            error: () => {
              this.toastMsg = 'Errore durante il turno della CPU.';
            }
          });
      }, 1500); // aspetts prima di far tirare la cpu
    }

        },
        error: () => (this.toastMsg = 'Errore nel caricamento dello stato.')
      });
  }

  private indexPlayers(players: any[]) { /** riceve in input un array di giocatori */
    this.playersByPos = {};
    for (let p of players) { // scorre ogni giocatore dell array players
      const pos = p.position;
      if (!this.playersByPos[pos]) /** se non esiste una voce per quella posizione
      crea un array vuoto e gli va a inserire l utente per tenere traccia 
      di quali giocatori si trovano nella cella */
        this.playersByPos[pos] = [];
      this.playersByPos[pos].push(p.user_id);
    }
  }

  private resolveUserNames(players: any[]) { // roceve un array di oggetti players
    for (let p of players) {
      const uid = p.user_id;
      if (!this.auth.getUsernameCache()[uid]) { /** vede se il nome utente è gia
        memorizzato in cache, restituisce un oggetto che mappa
        user id in username se non ce lo dobbiamo richieedere  */
        this.http
          .get<any>(`http://localhost:5100/get_username/${uid}`)
          .subscribe(r => this.auth.cacheUsername(uid, r['Username cercato']));
      }
    }
    
  }

  displayName(uid: string): string {
  const username = this.auth.getUsernameCache()[uid];
  if (!username) {
    return uid.slice(0, 6) + '…'; /** se username non è presente in cache visualizza
    le prime 6 cifre dell user id */
  }

  // Se l'username inizia con 'CPU_', mostra solo 'CPU'
  if (username.startsWith('CPU_')) {
    return 'CPU';
  }

  return username;
}


  isCurrentTurn(idx: number): boolean {
    if (!this.game) return false;
    return (
      this.game.current_turn === this.auth.getUserId() &&
      this.playersByPos[idx]?.includes(this.game.current_turn)
    ); /** return true se è il mio turno e mi trovo in una cella */
  }

  async rollDice() {
    if (!this.auth.getUserId() || !this.gameId) return;

    this.loading = true;
    this.toastMsg = '';

    this.http
      .post<any>('http://localhost:5100/roll_dice', {
        user_id: this.auth.getUserId(),
        game_id: this.gameId // corpo richiesta json
      })
      .pipe(finalize(() => (this.loading = false))) /**vinee eseguito alla fine della richeista
      , this.loading false DA RIVEDERE  */
      .subscribe({
        next: async res => { // eseguo asyinc con la risposta res
          this.previousPosition = res.previous_position;
          this.movementDelta = Math.abs(res.new_position - this.previousPosition);

          this.lastDice = res.dice;
          this.lastPosition = res.new_position;

          const cell = this.specialCells[res.new_position]; /** controll se 
          nella nuova cella ce una cella speciale */
          this.backMessage = '';
          this.forwardMessage = '';

          if (cell?.type === 'back') {
            this.backMessage = `Sei tornato indietro di ${cell.value} caselle!`;
          } else if (cell?.type === 'forward') {
             this.forwardMessage = `Sei avanzato  di ${cell.value} caselle in più!`;
          }else if (cell?.type === 'skip') {
            this.toastMsg = `Attendi un turno!`;
            this.disableRoll = true;
          }

          this.loadState();
        },
        error: () => (this.toastMsg = 'Errore nel lancio del dado.')
      });
  }

  clearToast() {
    this.toastMsg = '';
  }

  getCurrentPlayer() {
  if (!this.game || !Array.isArray(this.game.players)) return null;
  return this.game.players.find((p: any) => p.user_id === this.auth.getUserId());
}
}
