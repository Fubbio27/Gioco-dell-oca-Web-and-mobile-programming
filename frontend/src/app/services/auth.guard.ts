/* creato perchè auth guard (canActivate) è una funzione che angular
esegue prima di attivare una rotta.

lo uso per scegliere se l'utente può accedere o no


*/

import { inject } from '@angular/core'; /** usata per accedere a servizi fuori dai componenti */
import { CanActivateFn, Router } from '@angular/router'; /** il primo 
è un tipo che rappresenta una funzione di guardia usata per proteggere le rotte
la seconda gestisce la navigazione tra le pagine */
import { AuthService } from './auth.service';

export const authGuard: CanActivateFn = () => { /** definisco il mio guard come funzione 
  angular lo usera quando tento di accedere a rotte prottette */
  const authService = inject(AuthService);
  const router = inject(Router); /**iniezione dei servzi, usato per reindirizzare 
  l'utente se necessario */

  const isLoggedIn = sessionStorage.getItem('user_id') !== null; // verifico se utente è loggato

  if (!isLoggedIn) {
    router.navigate(['/home']);  // Reindirizza alla home pubblica se non sei loggato
    return false;
  }
  // altrimenti se sei loggato ti consente l accesso alla rotta

  return true;
};