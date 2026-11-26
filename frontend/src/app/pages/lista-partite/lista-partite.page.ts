import { Component } from '@angular/core';                      
import { CommonModule } from '@angular/common';                   
import { FormsModule } from '@angular/forms';                   
import { IonicModule } from '@ionic/angular';                   
import { HttpClient, HttpClientModule } from '@angular/common/http'; 
import { Router } from '@angular/router';                       
import { AuthService } from 'src/app/services/auth.service';    

@Component({
  selector: 'app-lista-partite',                             
  standalone: true,                                            
  imports: [CommonModule, FormsModule, IonicModule, HttpClientModule], 
  templateUrl: './lista-partite.page.html',                     
})
export class ListaPartitePage {
  availableGames: any[] = []; // array che contiene partite ricevute dal server
  error = '';             
  info = '';            

  constructor(
    private http: HttpClient,   
    private auth: AuthService,   
    private router: Router       
  ) {}

  // Metodo che viene eseguito appena la pagina entra in vista prima che la pagina sia visibile
  ionViewWillEnter() { /** metodo ionic che viene eseguito ogni volta che la pagina sta 
    per diventare visibile, non come ngoninit che viene eseguito una volta sola alla creazione del 
    componente */
    this.loadGames();           // Chiamata per caricare la lista partite dal server
  }


  public loadGames() {
    const user_id = this.auth.getUserId();  

    this.http.get<any>(`http://localhost:5100/lista_games/${user_id}`)
      .subscribe({    // con subscribe facciamo la gestione asincrona della risposta del server                      
        next: res => {
          this.availableGames = res.available_games;  // Popola l'array delle partite
          this.error = '';                         
          this.info = '';                           
        },
        error: () => {
          this.error = 'Errore durante il caricamento delle partite.'; 
        }
      });
  }


  unisciti(game_id: string, maxPlayers: number) {
    const user_id = this.auth.getUserId();  // Ottiene l'user ID
   
    this.http.post<any>('http://localhost:5100/join_game', { user_id, game_id }) // payoad sono i parametri passati
      .subscribe({   /** se la richeista ha successo : */                       
        next: () => { /** next è un risultato della post, indica che la richiesta ha successo, error errore */
        const waiting = JSON.parse(localStorage.getItem('waitingGameIds') || '[]') as string[]; /** converte la stringa json
        in un array, di stringhe in questo caso, gestice anche se la risposta è null []  */
        if (!waiting.includes(game_id)) { // se la partita non è nella lista
          waiting.push(game_id); // aggiunog la partita in lista
          localStorage.setItem('waitingGameIds', JSON.stringify(waiting)); // salva l'array nel browser, convertendolo in stringa json
        }
        this.router.navigate(['/lobby', game_id], { queryParams: { maxPlayers } });
        },
        error: () => {
          this.error = 'Errore durante l\'unione alla partita.';
        }
      });
  }
}
