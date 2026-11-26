// src/app/app.routes.ts
 /*import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    redirectTo: 'home',
    pathMatch: 'full',
  },
  {
    path: 'home',
    loadComponent: () => import('./home/home.page').then(m => m.HomePage),
  },
  {
    path: 'login',
    loadComponent: () => import('./login/login.page').then(m => m.LoginPage),
  },

  {
    path: 'register',
    loadComponent: () => import('./register/register.page').then( m => m.RegisterPage)
  },
 
{
  path: 'crea-partita',
  loadComponent: () =>
    import('./crea-partita/crea-partita.page').then(m => m.CreaPartitaPage)
},

   {
  path: 'lista-partite',
  loadComponent: () => import('./pages/lista-partite/lista-partite.page')
    .then(m => m.ListaPartitePage)
},

  {
  path: 'partita/:id',
  loadComponent: () =>import('./pages/partita/partita.page').then((m) => m.PartitaPage)
},
  {
    path: 'lobby/:id',
    loadComponent: () => import('./pages/lobby/lobby.page').then( m => m.LobbyPage)
  }


];

*/

// src/app/app.routes.ts
import { Routes } from '@angular/router';
import { authGuard } from './services/auth.guard'; // aggiunto per logout automatico

export const routes: Routes = [  /** crea un array di rotte
  ciascuna associata ad un path url e ad un component */
  {
    path: '',
    redirectTo: 'home',   /** se apro un url senza / vengo reindirizzato ad home */
    pathMatch: 'full',    /** solo se l'url è esattamente vuoto */
  },
  {
    path: 'home',        /** quando visito / home angular carica il componetne homepage
    usa il lazy loading, ossai viene caricato solo quando serve */
    loadComponent: () => import('./home/home.page').then(m => m.HomePage),
  },
  {
    path: 'login',
    loadComponent: () => import('./login/login.page').then(m => m.LoginPage),
  },
  
  {
    path: 'register',
    loadComponent: () => import('./register/register.page').then( m => m.RegisterPage)
  },
  
  
// rotte protette per non far entrare tramite url a queste funzioni se si è effettuato il logout automatico
/* quando provo ad aprire le rotte che devo non devono essere aperte senza
login , chiamo la funzione authguard che verifica se sono loggato o meno (vedi logica di 
auth.guard.ts)  */
  

{
  path: 'crea-partita',
  loadComponent: () =>
    import('./crea-partita/crea-partita.page').then(m => m.CreaPartitaPage),
    canActivate: [authGuard] /** */
},

   {
  path: 'lista-partite',
  loadComponent: () => import('./pages/lista-partite/lista-partite.page')
    .then(m => m.ListaPartitePage),
  canActivate: [authGuard]
},

  {
  path: 'partita/:id',
  loadComponent: () =>import('./pages/partita/partita.page').then((m) => m.PartitaPage),
  canActivate: [authGuard]
},
  {
    path: 'lobby/:id',
    loadComponent: () => import('./pages/lobby/lobby.page').then( m => m.LobbyPage),
    canActivate: [authGuard]
  }


];
