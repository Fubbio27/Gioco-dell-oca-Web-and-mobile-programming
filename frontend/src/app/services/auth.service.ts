/*import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs'; */
/*
@Injectable({
  providedIn: 'root'
})
export class AuthService {
  // qui mettiamo il nostro cache locale delle username
  private usernameCache: Record<string,string> = {};

  private loggedIn = new BehaviorSubject<boolean>(this.hasUserId());
  get isLoggedIn$() {
    return this.loggedIn.asObservable();
  }

  // salva nel cache
  cacheUsername(uid: string, name: string): void {
    this.usernameCache[uid] = name;
  }

  // legge il cache
  getUsernameCache(): Record<string,string> {
    return this.usernameCache;
  }

  private hasUserId(): boolean {
    return !!localStorage.getItem('user_id');
  }

  getUserId(): string {
    return localStorage.getItem('user_id') || '';
  }

  login(userId: string) {
    localStorage.setItem('user_id', userId);
    this.loggedIn.next(true);
  }

  logout() {
    localStorage.removeItem('user_id');
    this.loggedIn.next(false);
  }

  checkLogin() {
    this.loggedIn.next(this.hasUserId());
  }
}
*/

import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';


@Injectable({  /** questa classe è un servizio che puo essere iniettato nei componeenti */
  providedIn: 'root'  // dice di creare un unica istanza del servizio per tutta lapp
})
export class AuthService {
  // qui mettiamo il nostro cache locale delle username
  private usernameCache: Record<string,string> = {};  /* salva temparaneamente coppie user id username
  serve come cache in memoria, viene perso se ricarichi la pagina.
  record è una mappa che collega una chiave che punta ad unaltra stringa*/ 

  private loggedIn = new BehaviorSubject<boolean>(this.hasUserId());/* emette valori booleani nel tempo
  e viene inizializzato con this.hasuserid */
  get isLoggedIn$() { /** è un obseervable che i componenti possono ascoltare
    per vedere se utente è loggato o meno */
    return this.loggedIn.asObservable();
  }

  // salva nel cache in nome di un utente associato al suo ID
  cacheUsername(uid: string, name: string): void {
    this.usernameCache[uid] = name;
  }

  // legge il cache
  getUsernameCache(): Record<string,string> {
    return this.usernameCache;
  }

  private hasUserId(): boolean {
    return !!sessionStorage.getItem('user_id'); // cambio local storage in session storage
  }

  getUserId(): string {
    return localStorage.getItem('user_id') || '';
  }

  login(userId: string) {
    localStorage.setItem('user_id', userId);
    sessionStorage.setItem('user_id', userId); // modifica per il logout automatico
    this.loggedIn.next(true); /** notifico che il login è attivo */
  }
//modifiche aggiunte perchè useremo session storage per monitorare il log dell'utente
// poichè cosi quando l'utente chiude la scheda session storage viene distrutto
// mentre usando local storage c'è il rischio che il browser chiuda la scheda più 
// velocemente al tempo per effettuare logout(), il codice si esegue ma local storage
// non viene aggiornato correttamente. quindi modifico il controllo in hasUserId

  logout() {
    localStorage.removeItem('user_id');
    sessionStorage.removeItem('user_id'); // modifica logout automatico
    this.loggedIn.next(false);
  }

  checkLogin() {
    this.loggedIn.next(this.hasUserId());
  }
}