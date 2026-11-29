import { ChangeDetectorRef, Component, inject } from '@angular/core';

import { FormsModule } from '@angular/forms';
import {
  AlertController,
  IonContent,
  IonButton,
  IonTextarea,
  IonCard,
  IonCardContent,
  IonSelect,
  IonSelectOption,
} from '@ionic/angular';
import { RouterLink } from '@angular/router';

import { PostulacionService } from '../../../core/services/PostulacionService';
import { AsignaturaService } from '../../../core/services/AsignaturaService';
import { SideMenuComponent } from '../../../shared/components/side-menu/side-menu.component';
import { PostulacionAyudante } from '../../../models/IPostulacionAyudante';
import { IAsignatura } from '../../../models/IAsignatura';
import { LoginService } from '../../../core/services/LoginService';

@Component({
  selector: 'app-postular-ayudante',
  templateUrl: './postular-ayudante.page.html',
  styleUrls: ['./postular-ayudante.page.scss'],
  standalone: true,
  imports: [
    IonContent,
    IonButton,
    IonTextarea,
    IonCard,
    IonCardContent,
    IonSelect,
    IonSelectOption,
    FormsModule,
    RouterLink,
    SideMenuComponent,
  ],
})
export class PostularAyudantePage {
  private postulacionService = inject(PostulacionService);
  private asignaturaService = inject(AsignaturaService);
  private alertController = inject(AlertController);
  private cdr = inject(ChangeDetectorRef);
  private loginService = inject(LoginService);

  motivo = '';
  experiencia = '';

  // Temporal hasta implementar autenticación real
  idUsuarioActual: number | null = null;

  solicitudEnviada = false;
  enviandoSolicitud = false;

  asignaturasDisponibles: IAsignatura[] = [];
  idAsignaturaSeleccionada: number | null = null;

  // DTO de la Postulacion
  miPostulacionReciente: PostulacionAyudante | null = null;

  /** Inserted by Angular inject() migration for backwards compatibility */
  constructor(...args: unknown[]);

  constructor() {}

  ionViewWillEnter() {
    this.motivo = '';
    this.experiencia = '';
    this.idAsignaturaSeleccionada = null;
    this.solicitudEnviada = false;
    this.enviandoSolicitud = false;
    this.miPostulacionReciente = null;

    this.cargarAsignaturasDisponibles();
    this.cdr.markForCheck();
  }

  private obtenerIdUsuarioSession() {
    const idUsuario = this.loginService.obtenerIdUsuario();

    if (!idUsuario) {
      return null;
    }

    return idUsuario;
  }

  cargarAsignaturasDisponibles() {
    this.asignaturaService.obtenerAsignaturas().subscribe({
      next: (data) => {
        this.asignaturasDisponibles = data;
        this.cdr.markForCheck();
      },
      error: (err) => console.error('Error al cargar catálogo de asignaturas', err),
    });
  }

  enviarSolicitud() {
    if (this.enviandoSolicitud) {
      return;
    }

    const motivo = this.motivo.trim();
    const experiencia = this.experiencia.trim();
    const idUsuario = this.obtenerIdUsuarioSession();

    if (!idUsuario) {
      return console.warn('No se pudo obtener el ID del usuario de la sesión.');
    }

    // Validamos solo los campos obligatorios principales (motivo y experiencia)
    if (!motivo || !experiencia) {
      console.warn('El motivo y la experiencia son obligatorios.');
      return;
    }

    this.enviandoSolicitud = true;

    this.postulacionService
      .postularComoAyudante(
        idUsuario,
        this.idAsignaturaSeleccionada, // Puede ser null o number sin romper la validación
        motivo,
        experiencia
      )
      .subscribe({
        next: (respuesta: PostulacionAyudante) => {
          console.log('Solicitud de ayudante enviada:', respuesta);

          this.enviandoSolicitud = false;
          this.solicitudEnviada = true;

          this.miPostulacionReciente = respuesta;

          this.motivo = '';
          this.experiencia = '';
          this.idAsignaturaSeleccionada = null;

          this.cdr.detectChanges();
        },

        error: async (error) => {
          console.error('Error al enviar solicitud de ayudante:', error);

          this.enviandoSolicitud = false;
          this.cdr.detectChanges();

          if (error.status === 409) {
            const alert = await this.alertController.create({
              cssClass: 'entrepares-alert',
              header: 'Postulación pendiente',
              message: 'Ya tienes una postulación pendiente. Debes esperar a que sea revisada.',
              buttons: [
                {
                  text: 'Aceptar',
                  cssClass: 'entrepares-alert-button',
                },
              ],
            });

            await alert.present();
            return;
          }

          const alert = await this.alertController.create({
            cssClass: 'entrepares-alert',
            header: 'Error',
            message: 'No fue posible enviar la postulación. Intenta nuevamente.',
            buttons: [
              {
                text: 'Aceptar',
                cssClass: 'entrepares-alert-button',
              },
            ],
          });

          await alert.present();
        },
      });
  }
}
