import { ChangeDetectorRef, Component } from '@angular/core';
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
  IonNote
} from '@ionic/angular';
import { RouterLink } from '@angular/router';

import { SideMenuComponent } from '../../../shared/components/side-menu/side-menu.component';

import { TicketService } from '../../../core/services/ConsultaService';
import { LoginService } from '../../../core/services/LoginService';

import { MisTutoria } from '../../../models/IMisTutorias';

@Component({
  selector: 'app-evaluaciones',
  templateUrl: './evaluaciones.page.html',
  styleUrls: ['./evaluaciones.page.scss'],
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
    SideMenuComponent
  ]
})
export class EvaluacionesPage {

  pendientes: MisTutoria[] = [];
  realizadas: MisTutoria[] = [];

  cargando = false;
  errorCarga = '';

  constructor(
    private ticketService: TicketService,
    private loginService: LoginService,
    private cdr: ChangeDetectorRef
  ) {}

  ionViewWillEnter(): void {
    this.cargarEvaluaciones();
  }

  private cargarEvaluaciones(): void {
    const idUsuario =
      this.loginService.obtenerIdUsuario();

    if (!idUsuario) {
      this.errorCarga =
        'No fue posible identificar al usuario de la sesión.';

      return;
    }

    this.cargando = true;
    this.errorCarga = '';

    this.ticketService
      .obtenerMisTutorias(idUsuario)
      .subscribe({
        next: (tutorias) => {
          const finalizadas = tutorias.filter(
            (tutoria) =>
              tutoria.ayudantia?.estado === 'FINALIZADA'
          );

          this.pendientes = finalizadas.filter(
            (tutoria) =>
              !tutoria.ayudantia?.evaluacion
          );

          this.realizadas = finalizadas.filter(
            (tutoria) =>
              !!tutoria.ayudantia?.evaluacion
          );

          this.cargando = false;

          this.cdr.markForCheck();
        },

        error: (error) => {
          console.error(
            'Error al cargar evaluaciones:',
            error
          );

          this.errorCarga =
            'No fue posible cargar las evaluaciones.';

          this.cargando = false;

          this.cdr.markForCheck();
        }
      });
  }
}