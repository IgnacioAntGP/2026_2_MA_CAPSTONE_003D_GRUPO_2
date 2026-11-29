import { ChangeDetectorRef, Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  IonContent,
  IonButton,
  IonCard,
  IonCardHeader,
  IonCardTitle,
  IonCardContent,
  IonChip,
  IonBadge,
  IonNote,
} from '@ionic/angular';

import { RouterLink, Router } from '@angular/router';

import { TicketService } from '../../../core/services/ConsultaService';
import { MisTutoria } from '../../../models/IMisTutorias';
import { AyudantiaService } from '../../../core/services/AyudantiaService';
import { SideMenuComponent } from '../../../shared/components/side-menu/side-menu.component';
import { LoginPage } from '../../public/login/login.page';
import { LoginService } from '../../../core/services/LoginService';

@Component({
  selector: 'app-mis-ayudantias',
  templateUrl: './mis-ayudantias.page.html',
  styleUrls: ['./mis-ayudantias.page.scss'],
  standalone: true,
  imports: [
    IonContent,
    IonButton,
    IonCard,
    IonCardHeader,
    IonCardTitle,
    IonCardContent,
    IonChip,
    IonBadge,
    IonNote,
    CommonModule,
    RouterLink,
    SideMenuComponent,
  ],
})
export class MisAyudantiasPage {
  private ticketService = inject(TicketService);
  private ayudantiaService = inject(AyudantiaService);
  private router = inject(Router);
  private cdr = inject(ChangeDetectorRef);
  private loginService = inject(LoginService);

  tutorias: MisTutoria[] = [];

  idUsuarioActual: number | null = null;

  /** Inserted by Angular inject() migration for backwards compatibility */
  constructor(...args: unknown[]);

  constructor() {}

  ionViewWillEnter(): void {
    this.cargarMisTutorias();
  }

  private obtenerIdUsuarioSession() {
    const idUsuario = this.loginService.obtenerIdUsuario();

    if (!idUsuario) {
      return null;
    }

    return idUsuario;
  }

  cargarMisTutorias() {
    const idUsuario = this.obtenerIdUsuarioSession();

    if (!idUsuario) {
      return console.warn('No se pudo obtener el ID del usuario en la sesion.');
    }

    this.ticketService.obtenerMisTutorias(idUsuario).subscribe({
      next: (data) => {
        this.tutorias = data;

        this.cdr.markForCheck();

        console.log('Mis tutorías:', data);
      },

      error: (error) => {
        console.error('Error al cargar mis tutorías:', error);
      },
    });
  }

  aceptarAyudante(idSolicitud: number) {
    this.ayudantiaService.confirmarAyudante(idSolicitud).subscribe({
      next: () => {
        const item = this.tutorias.find((tutoria) => tutoria.id_solicitud === idSolicitud);

        if (item) {
          item.estado_solicitud = 'ACEPTADA';

          this.cdr.markForCheck();
        }
      },

      error: (error) => {
        console.error('Error al aceptar ayudante:', error);
      },
    });
  }

  rechazarAyudante(idSolicitud: number) {
    this.ayudantiaService.rechazarAyudante(idSolicitud).subscribe({
      next: () => {
        const item = this.tutorias.find((tutoria) => tutoria.id_solicitud === idSolicitud);

        if (item) {
          item.estado_solicitud = 'PENDIENTE';
          item.ayudante = null;

          this.cdr.markForCheck();
        }
      },

      error: (error) => {
        console.error('Error al rechazar ayudante:', error);
      },
    });
  }

  verMiAyudantia(tutoria: MisTutoria) {
    const idAyudantia = tutoria.ayudantia?.id_ayudantia;

    if (idAyudantia) {
      this.router.navigate([`/gestion-ayudantia`, idAyudantia]);
    } else {
      console.warn('La tutoría aún no tiene una ayudantía activa asignada.');
      // Opcional: Mostrar un alert o toast indicando que el espacio se habilitará cuando la tutoría esté aceptada.
    }
  }
}
