import { ChangeDetectorRef, Component, EventEmitter, OnInit, Output, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { IonButton, IonIcon } from '@ionic/angular';
import { addIcons } from 'ionicons';
import { closeOutline, notificationsOutline, starOutline } from 'ionicons/icons';
import { finalize, take, timeout } from 'rxjs';
import { AyudanteService } from '../../../core/services/AyudanteService';
import { AyudantiaService } from '../../../core/services/AyudantiaService';
import { LoginService } from '../../../core/services/LoginService';
import { Notificacion, NotificacionService } from '../../../core/services/NotificacionService';
import { PerfilPublicoAyudante } from '../../../models/IAyudante';

@Component({
  selector: 'app-notificaciones',
  templateUrl: './notificaciones.component.html',
  styleUrls: ['./notificaciones.component.scss'],
  standalone: true,
  imports: [CommonModule, IonButton, IonIcon],
})
export class NotificacionesComponent implements OnInit {
  private notificacionService = inject(NotificacionService);
  private ayudanteService = inject(AyudanteService);
  private ayudantiaService = inject(AyudantiaService);
  private loginService = inject(LoginService);
  private router = inject(Router);
  private cdr = inject(ChangeDetectorRef);

  @Output() panelOpened = new EventEmitter<void>();

  notificacionesAbiertas = false;
  cargandoNotificaciones = false;
  errorNotificaciones = false;
  notificaciones: Notificacion[] = [];
  noLeidas = 0;
  notificacionSeleccionada: Notificacion | null = null;
  perfilAyudanteSeleccionado: PerfilPublicoAyudante | null = null;
  perfilAyudanteAbierto = false;
  cargandoPerfilAyudante = false;
  errorPerfilAyudante = false;
  procesandoDecision = false;
  errorDecision = false;
  idUsuarioActual: number | null = null;

  /** Inserted by Angular inject() migration for backwards compatibility */
  constructor(...args: unknown[]);

  constructor() {
    addIcons({ closeOutline, notificationsOutline, starOutline });
  }

  ngOnInit(): void {
    this.sincronizarUsuarioActual();
    this.cargarNoLeidas();
  }

  alternarNotificaciones(): void {
    this.notificacionesAbiertas = !this.notificacionesAbiertas;

    if (this.notificacionesAbiertas) {
      this.panelOpened.emit();
      this.cargarNoLeidas();
      this.cargarNotificaciones();
    }
  }

  cerrarNotificaciones(): void {
    this.notificacionesAbiertas = false;
  }

  cargarNoLeidas(): void {
    const idUsuario = this.sincronizarUsuarioActual();
    if (!idUsuario) return;

    this.notificacionService
      .contarNoLeidas(idUsuario)
      .pipe(take(1))
      .subscribe({
        next: (respuesta) => {
          if (this.loginService.obtenerIdUsuario() !== idUsuario) return;
          this.noLeidas = respuesta.no_leidas;
          this.cdr.detectChanges();
        },
        error: (err) => {
          console.error('Error al obtener notificaciones no leídas:', err);
          this.noLeidas = 0;
          this.cdr.detectChanges();
        },
      });
  }

  cargarNotificaciones(): void {
    const idUsuario = this.sincronizarUsuarioActual();
    if (!idUsuario) return;

    this.cargandoNotificaciones = true;
    this.errorNotificaciones = false;
    this.cdr.detectChanges();

    this.notificacionService
      .obtenerPorUsuario(idUsuario)
      .pipe(
        take(1),
        timeout(8000),
        finalize(() => {
          this.cargandoNotificaciones = false;
          this.cdr.detectChanges();
        })
      )
      .subscribe({
        next: (data) => {
          if (this.loginService.obtenerIdUsuario() !== idUsuario) return;

          this.notificaciones = Array.isArray(data)
            ? data.filter((notificacion) => notificacion.id_usuario_destino === idUsuario)
            : [];
          this.cdr.detectChanges();
        },
        error: (err) => {
          console.error('Error al obtener notificaciones:', err);
          this.notificaciones = [];
          this.errorNotificaciones = true;
          this.cdr.detectChanges();
        },
      });
  }

  seleccionarNotificacion(notificacion: Notificacion): void {
    const idUsuario = this.sincronizarUsuarioActual();
    if (!idUsuario || notificacion.id_usuario_destino !== idUsuario) return;

    this.notificacionSeleccionada = notificacion;
    this.errorPerfilAyudante = false;

    if (notificacion.leida) {
      this.abrirNotificacion(notificacion);
      return;
    }

    this.notificacionService
      .marcarComoLeida(notificacion.id_notificacion, idUsuario)
      .pipe(take(1))
      .subscribe({
        next: () => {
          notificacion.leida = true;
          this.noLeidas = Math.max(0, this.noLeidas - 1);
          this.cdr.detectChanges();
          this.abrirNotificacion(notificacion);
        },
        error: (err) => {
          console.error('Error al marcar la notificación como leída:', err);
        },
      });
  }

  private abrirNotificacion(notificacion: Notificacion): void {
    if (notificacion.tipo === 'AYUDANTIA_FINALIZADA') {
      const idAyudantia = notificacion.solicitud?.ayudantia?.id_ayudantia;

      if (!idAyudantia) {
        console.error('La notificación de ayudantía finalizada no tiene una ayudantía asociada.');
        return;
      }

      this.cerrarNotificaciones();
      this.router.navigate(['/evaluar-tutoria', idAyudantia]);
      return;
    }

    if (notificacion.tipo === 'ESTUDIANTE_ACEPTO_AYUDANTE') {
      this.cerrarNotificaciones();
      this.router.navigate(['/ayudante/tabs/mis-ayudantias']);
      return;
    }

    this.cargarPerfilAyudante(notificacion);
  }

  private cargarPerfilAyudante(notificacion: Notificacion): void {
    const idUsuarioOrigen = notificacion.id_usuario_origen;
    if (!idUsuarioOrigen) {
      console.error('La notificación no tiene un usuario de origen asociado.');
      this.errorPerfilAyudante = true;
      return;
    }

    this.cargandoPerfilAyudante = true;
    this.errorPerfilAyudante = false;
    this.perfilAyudanteSeleccionado = null;
    this.cdr.detectChanges();

    this.ayudanteService
      .obtenerPerfilPublico(idUsuarioOrigen)
      .pipe(
        take(1),
        timeout(8000),
        finalize(() => {
          this.cargandoPerfilAyudante = false;
          this.cdr.detectChanges();
        })
      )
      .subscribe({
        next: (perfil) => {
          this.perfilAyudanteSeleccionado = perfil;
          this.notificacionesAbiertas = false;
          this.perfilAyudanteAbierto = true;
          this.cdr.detectChanges();
        },
        error: (err) => {
          console.error('Error al obtener el perfil del ayudante:', err);
          this.errorPerfilAyudante = true;
          this.cdr.detectChanges();
        },
      });
  }

  obtenerAsignatura(notificacion: Notificacion): string | null {
    return notificacion.solicitud?.consulta?.asignatura?.nombre ?? null;
  }

  obtenerTituloConsulta(notificacion: Notificacion): string | null {
    return notificacion.solicitud?.consulta?.titulo ?? null;
  }

  obtenerResultadoNotificacion(
    notificacion: Notificacion
  ): 'PENDIENTE' | 'ACEPTADA' | 'RECHAZADA' | null {
    const solicitud = notificacion.solicitud;
    if (!solicitud) return null;

    const idUsuarioOrigen = notificacion.id_usuario_origen;
    const idUsuarioAyudanteActual = solicitud.ayudante?.id_usuario ?? null;

    if (solicitud.estado === 'EN PROCESO' && idUsuarioAyudanteActual === idUsuarioOrigen) {
      return 'PENDIENTE';
    }

    if (solicitud.estado === 'ACEPTADA' && idUsuarioAyudanteActual === idUsuarioOrigen) {
      return 'ACEPTADA';
    }

    if (solicitud.estado === 'PENDIENTE' && idUsuarioAyudanteActual === null) {
      return 'RECHAZADA';
    }

    if (idUsuarioAyudanteActual !== null && idUsuarioAyudanteActual !== idUsuarioOrigen) {
      return 'RECHAZADA';
    }

    return null;
  }

  cerrarPerfilAyudante(): void {
    this.perfilAyudanteAbierto = false;
    this.perfilAyudanteSeleccionado = null;
  }

  aceptarAyudanteSeleccionado(): void {
    const idSolicitud = this.notificacionSeleccionada?.id_solicitud;
    if (!idSolicitud) return;

    this.procesandoDecision = true;
    this.errorDecision = false;
    this.ayudantiaService
      .confirmarAyudante(idSolicitud)
      .pipe(
        take(1),
        finalize(() => {
          this.procesandoDecision = false;
          this.cdr.detectChanges();
        })
      )
      .subscribe({
        next: () => {
          if (this.notificacionSeleccionada?.solicitud) {
            this.notificacionSeleccionada.solicitud.estado = 'ACEPTADA';
          }
          this.perfilAyudanteAbierto = false;
          this.cdr.detectChanges();
        },
        error: (err) => {
          console.error('Error al aceptar ayudante:', err);
          this.errorDecision = true;
          this.cdr.detectChanges();
        },
      });
  }

  rechazarAyudanteSeleccionado(): void {
    const idSolicitud = this.notificacionSeleccionada?.id_solicitud;
    if (!idSolicitud) return;

    this.procesandoDecision = true;
    this.errorDecision = false;
    this.ayudantiaService
      .rechazarAyudante(idSolicitud)
      .pipe(
        take(1),
        finalize(() => {
          this.procesandoDecision = false;
          this.cdr.detectChanges();
        })
      )
      .subscribe({
        next: () => {
          if (this.notificacionSeleccionada?.solicitud) {
            this.notificacionSeleccionada.solicitud.estado = 'PENDIENTE';
          }
          this.perfilAyudanteAbierto = false;
          this.cdr.detectChanges();
        },
        error: (err) => {
          console.error('Error al rechazar ayudante:', err);
          this.errorDecision = true;
          this.cdr.detectChanges();
        },
      });
  }

  private sincronizarUsuarioActual(): number | null {
    const idUsuario = this.loginService.obtenerIdUsuario();
    if (idUsuario !== this.idUsuarioActual) {
      this.idUsuarioActual = idUsuario;
      this.notificaciones = [];
      this.noLeidas = 0;
      this.notificacionSeleccionada = null;
    }
    return idUsuario;
  }
}
