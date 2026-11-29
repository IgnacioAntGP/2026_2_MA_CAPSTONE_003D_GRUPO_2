import { Component, OnInit } from '@angular/core';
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
  templateUrl: './side-menu.component.html',
  styleUrls: ['./side-menu.component.scss'],
  standalone: true,
  imports: [RouterLink, IonButton, IonIcon, NotificacionesComponent],
})
export class SideMenuComponent implements OnInit {
  menuAbierto = false;
  rolesUsuario: string[] = [];
  idUsuarioActual: number | null = null;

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

  ngOnInit(): void {
    this.sincronizarRoles();
    this.idUsuarioActual = this.loginService.obtenerIdUsuario();
  }

  alternarMenu(): void {
    this.menuAbierto = !this.menuAbierto;
  }

  cerrarMenu(): void {
    this.menuAbierto = false;
  }

  private sincronizarRoles(): void {
    this.rolesUsuario = this.loginService
      .obtenerRoles()
      .map((rol) => rol.nombre.trim().toUpperCase());
  }

  cerrarSesion(): void {
    this.loginService.cerrarSesion();
    this.router.navigate(['/login'], { replaceUrl: true });
  }
}
