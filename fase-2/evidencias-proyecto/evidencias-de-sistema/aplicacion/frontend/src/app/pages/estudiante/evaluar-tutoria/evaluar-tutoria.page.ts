import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import {
  IonContent,
  IonButton,
  IonTextarea,
  IonCard,
  IonCardHeader,
  IonCardTitle,
  IonCardContent,
  IonChip
} from '@ionic/angular';
import { ActivatedRoute, RouterLink } from '@angular/router';

import { SideMenuComponent } from '../../../shared/components/side-menu/side-menu.component';
import { EvaluacionService } from '../../../core/services/EvaluacionService';

import {
  ContextoEvaluacion,
  CrearEvaluacionPayload
} from '../../../models/IEvaluacion';

@Component({
  selector: 'app-evaluar-tutoria',
  templateUrl: './evaluar-tutoria.page.html',
  styleUrls: ['./evaluar-tutoria.page.scss'],
  standalone: true,
  imports: [
    IonContent,
    IonButton,
    IonTextarea,
    IonCard,
    IonCardHeader,
    IonCardTitle,
    IonCardContent,
    IonChip,
    CommonModule,
    FormsModule,
    RouterLink,
    SideMenuComponent
  ]
})
export class EvaluarTutoriaPage implements OnInit {

  idAyudantia: number | null = null;

  contexto: ContextoEvaluacion | null = null;

  valoracion = 0;
  comentario = '';

  cargando = false;
  enviando = false;

  errorCarga = '';
  errorEnvio = '';
  mensajeExito = '';

  constructor(
    private route: ActivatedRoute,
    private evaluacionService: EvaluacionService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit() {
    this.obtenerIdAyudantia();
  }

  private obtenerIdAyudantia(): void {
    const idAyudantia = Number(
      this.route.snapshot.paramMap.get('id_ayudantia')
    );

    if (
      !Number.isInteger(idAyudantia) ||
      idAyudantia <= 0
    ) {
      this.errorCarga =
        'No fue posible identificar la ayudantía que deseas evaluar.';

      return;
    }

    this.idAyudantia = idAyudantia;

    this.cargarContextoEvaluacion();
  }

  private cargarContextoEvaluacion(): void {
    if (!this.idAyudantia) {
      return;
    }

    this.cargando = true;
    this.errorCarga = '';

    this.evaluacionService
      .obtenerContextoEvaluacion(this.idAyudantia)
      .subscribe({
        next: (contexto) => {
          this.contexto = contexto;

          if (contexto.evaluacion) {
            this.valoracion =
              contexto.evaluacion.valoracion;

            this.comentario =
              contexto.evaluacion.comentario ?? '';
          }

          this.cargando = false;

          this.cdr.markForCheck();
        },

        error: (error) => {
          console.error(
            'Error al cargar contexto de evaluación:',
            error
          );

          this.errorCarga =
            error?.error?.error ??
            'No fue posible cargar la información de la ayudantía.';

          this.cargando = false;

          this.cdr.markForCheck();
        }
      });
  }

  seleccionarValoracion(valoracion: number): void {
    if (!this.contexto?.puedeEvaluar) {
      return;
    }

    if (valoracion < 1 || valoracion > 5) {
      return;
    }

    this.valoracion = valoracion;

    this.errorEnvio = '';
    this.mensajeExito = '';
  }

  enviarEvaluacion(): void {
    if (
      !this.idAyudantia ||
      !this.contexto?.puedeEvaluar ||
      this.enviando
    ) {
      return;
    }

    if (
      !Number.isInteger(this.valoracion) ||
      this.valoracion < 1 ||
      this.valoracion > 5
    ) {
      this.errorEnvio =
        'Selecciona una calificación de 1 a 5.';

      return;
    }

    const payload: CrearEvaluacionPayload = {
      id_ayudantia: this.idAyudantia,
      valoracion: this.valoracion,
      comentario:
        this.comentario.trim() || null
    };

    this.enviando = true;
    this.errorEnvio = '';
    this.mensajeExito = '';

    this.evaluacionService
      .crearEvaluacion(payload)
      .subscribe({
        next: (response) => {
          if (this.contexto) {
            this.contexto.evaluacion =
              response.evaluacion;

            this.contexto.puedeEvaluar = false;
          }

          this.mensajeExito =
            response.mensaje;

          this.enviando = false;

          this.cdr.markForCheck();
        },

        error: (error) => {
          console.error(
            'Error al enviar evaluación:',
            error
          );

          this.errorEnvio =
            error?.error?.error ??
            'No fue posible registrar la evaluación.';

          this.enviando = false;

          this.cdr.markForCheck();
        }
      });
  }

  estrellaSeleccionada(valor: number): boolean {
    return valor <= this.valoracion;
  }
}