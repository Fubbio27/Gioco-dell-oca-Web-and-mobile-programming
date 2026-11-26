/** serve a comunucare con un server backend,centralizziamo tutte
 * le chimate http al backend
 */

import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http'; // permette di fare richieste http
import { Observable } from 'rxjs'; /**
 * le http son reattive, restituiscono un obsevable che emette il risuktato quando arriva
la risposta
 */

@Injectable({  /** servizio che puo essere iniettato in altri
  componenti */
  providedIn: 'root' /** indica che questo servizio deve essere
  disponibile ovunque nell'app senza doverlo registrare manualmente in un modulo */
})
export class ApiService { /** con export rendo questa classe visibile
  anche fuoir da questo file, classe e nome della classe */
  private baseUrl = 'http://localhost:5000'; /** url base backend, tutti gli end
  point saranno collegati a questo inidrizzo */

  constructor(private http: HttpClient) {}

  createGame(body: any): Observable<any> /**obsevable rappresenta
  un tipo di dati asincroni che ariveranno in futuro, observable è il tipo fortnito
  dalla libreria rxjs usata per programmazione reattiva, any è il tipo di dati che si ci aspetta
  la richiesta della post viene incapsulata in un obsevable,quando il backend risponde il valore
  sarà emesso dakk observable */ {
    return this.http.post<any>(`${this.baseUrl}/create_game`, body); /**
    chiamata post all endpoint create game, invia i dati al corpo body
    restituisce un obeservable any */
  }


  setSpecialCells(payload: {
    game_id: string;  // valori di payload
    user_id: string;
    cells: Record<number, { type: string; value: number }>; // mappa stringa e valore
  }): Observable<any> {
    return this.http.post<any>(
      `${this.baseUrl}/set_special_cells`,
      payload
    );
  }

  rollDice(userId: string, gameId: string): Observable<any> {
    return this.http.post<any>(
      `${this.baseUrl}/roll_dice`,
      { user_id: userId, game_id: gameId }
    );
  }


  getGameState(gameId: string): Observable<any> {
    return this.http.get<any>(`${this.baseUrl}/game_state/${gameId}`);
  }

  getUsername(userId: string): Observable<any> {
    return this.http.get<any>(`${this.baseUrl}/get_username/${userId}`);
  }
}
