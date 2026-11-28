import { Component } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { IonButton, IonIcon } from '@ionic/angular';
import { addIcons } from 'ionicons';
import {
  closeOutline,
  documentTextOutline,
  logOutOutline,
  menuOutline,
  peopleOutline,
  personOutline,
  ribbonOutline,
  schoolOutline,
  settingsOutline,
  starOutline,
} from 'ionicons/icons';
import { LoginService } from '../../../core/services/LoginService';
import { NotificacionesComponent } from '../notificaciones/notificaciones.component';

@Component({
  selector: 'app-side-menu',
  templateUrl: './side-menu.page.html',
  styleUrls: ['./side-menu.page.scss'],
  standalone: true,
  imports: [RouterLink, IonButton, IonIcon, NotificacionesComponent],
})
export class SideMenuComponent {
  menuAbierto = false;

  constructor(
    private loginService: LoginService,
    private router: Router
  ) {
    addIcons({
      menuOutline,
      closeOutline,
      documentTextOutline,
      schoolOutline,
      starOutline,
      personOutline,
      ribbonOutline,
      peopleOutline,
      settingsOutline,
      logOutOutline,
    });
  }

  alternarMenu(): void {
    this.menuAbierto = !this.menuAbierto;
  }

  cerrarMenu(): void {
    this.menuAbierto = false;
  }

  cerrarSesion(): void {
    this.loginService.cerrarSesion();
    this.router.navigate(['/login'], { replaceUrl: true });
  }
}
