import { LoginService } from './../../../core/services/LoginService';
import { ChangeDetectorRef, Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  IonContent,
  IonButton,
  IonCard,
  IonCardHeader,
  IonCardTitle,
  IonCardContent,
  IonChip,
  IonNote,
} from '@ionic/angular';
import { RouterLink } from '@angular/router';

import { TicketService } from '../../../core/services/ConsultaService';
import { Consulta } from '../../../models/IConsulta';
import { SideMenuComponent } from '../../../shared/components/side-menu/side-menu.component';

@Component({
  selector: 'app-mis-publicaciones',
  templateUrl: './mis-publicaciones.page.html',
  styleUrls: ['./mis-publicaciones.page.scss'],
  standalone: true,
  imports: [
    IonContent,
    IonButton,
    IonCard,
    IonCardHeader,
    IonCardTitle,
    IonCardContent,
    IonChip,
    IonNote,
    CommonModule,
    RouterLink,
    SideMenuComponent,
  ],
})
export class MisPublicacionesPage implements OnInit {
  private ticketService = inject(TicketService);
  private cdr = inject(ChangeDetectorRef);
  private loginService = inject(LoginService);

  publicaciones: Consulta[] = [];

  idUsuarioActual: number | null = null;

  /** Inserted by Angular inject() migration for backwards compatibility */
  constructor(...args: unknown[]);

  constructor() {}

  ngOnInit() {
    this.cargarMisPublicaciones();
  }

  ionViewWillEnter() {
    this.cargarMisPublicaciones();
  }

  private obtenerIdUsuarioSession() {
    const idUsuario = this.loginService.obtenerIdUsuario();

    if (!idUsuario) {
      return null;
    }

    return idUsuario;
  }

  cargarMisPublicaciones() {
    const idUsuario = this.obtenerIdUsuarioSession();

    if (!idUsuario) {
      return console.warn('No se pudo obtener el ID del usuario de la sesion.');
    }

    this.ticketService.obtenerMisConsultas(idUsuario).subscribe({
      next: (data) => {
        this.publicaciones = data;

        this.cdr.markForCheck();

        console.log('Mis publicaciones:', data);
      },
      error: (error) => {
        console.error('Error al cargar mis publicaciones:', error);
      },
    });
  }
}
