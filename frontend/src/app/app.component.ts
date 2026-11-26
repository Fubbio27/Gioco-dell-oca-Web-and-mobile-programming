/*import { Component } from '@angular/core';
import { IonicModule } from '@ionic/angular';
import { RouterOutlet } from '@angular/router';
import { HeaderComponent } from './components/header/header.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [IonicModule, RouterOutlet, HeaderComponent],
  templateUrl: 'app.component.html',
  styleUrls: ['app.component.scss'],
})
export class AppComponent {}

*/

import { Component } from '@angular/core';
import { IonicModule } from '@ionic/angular';
import { RouterOutlet } from '@angular/router';
import { HeaderComponent } from './components/header/header.component';

import { HostListener, OnInit } from '@angular/core';
import { AuthService } from './services/auth.service';
import { Router } from '@angular/router';

@Component({  /** configuraione del componente principale dell'app
  */
  selector: 'app-root', /** tag html usato per montare l app <app-root> */
  standalone: true,
  imports: [IonicModule, RouterOutlet, HeaderComponent],
  templateUrl: 'app.component.html',
  styleUrls: ['app.component.scss'],
})


// mie modifiche per logout automatico 

export class AppComponent implements OnInit {  /** classe del 
  componente. questa classe implementa la logica del componetne */

  constructor(
    private authService: AuthService, /** inietto il servizio authservice
    è un metodo che viene chinato quando angular crea un istanza della classe appcomponent */
    
  ) {}

 ngOnInit() {  /** life cycle hook chimato dopo che viene inizializzato il componente */
    

    this.authService.checkLogin(); // check login per vedere se sono loggato
                                   // quando faccio il login authservice salva user id in session storage
  } 


}
