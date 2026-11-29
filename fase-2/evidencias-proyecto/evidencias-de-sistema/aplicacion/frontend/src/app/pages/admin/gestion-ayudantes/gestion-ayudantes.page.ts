import { ChangeDetectorRef, Component, OnInit, inject } from '@angular/core';

import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';

import {
  IonContent,
  IonButton,
  IonCard,
  IonCardContent,
  IonBadge,
  IonSpinner,
  IonSearchbar,
} from '@ionic/angular';

import { AyudanteService } from '../../../core/services/AyudanteService';

import { SideMenuComponent } from '../../../shared/components/side-menu/side-menu.component';
import { PerfilPublicoAyudante } from '../../../models/IAyudante';

@Component({
  selector: 'app-gestion-ayudantes',
  templateUrl: './gestion-ayudantes.page.html',
  styleUrls: ['./gestion-ayudantes.page.scss'],
  standalone: true,
  imports: [
    IonContent,
    IonButton,
    IonCard,
    IonCardContent,
    IonBadge,
    IonSpinner,
    IonSearchbar,
    CommonModule,
    FormsModule,
    RouterLink,
    SideMenuComponent,
  ],
})
export class GestionAyudantesPage implements OnInit {
  private ayudanteService = inject(AyudanteService);
  private cdr = inject(ChangeDetectorRef);

  ayudantes: PerfilPublicoAyudante[] = [];

  busqueda: string = '';

  cargando: boolean = false;

  errorCarga: boolean = false;

  private solicitudEnCurso: boolean = false;

  /** Inserted by Angular inject() migration for backwards compatibility */
  constructor(...args: unknown[]);

  constructor() {}

  ngOnInit(): void {
    this.cargarAyudantes();
  }

  cargarAyudantes(): void {
    // Evita ejecutar una segunda consulta
    // si todavía existe una en curso.
    if (this.solicitudEnCurso) {
      return;
    }

    this.solicitudEnCurso = true;

    this.cargando = true;
    this.errorCarga = false;
    this.cdr.detectChanges();

    this.ayudanteService.obtenerTodos().subscribe({
      next: (data) => {
        this.ayudantes = [...data];

        this.cargando = false;
        this.errorCarga = false;
        this.solicitudEnCurso = false;

        this.cdr.detectChanges();
      },

      error: (error) => {
        console.error('Error al cargar ayudantes:', error);

        this.ayudantes = [];
        this.errorCarga = true;
        this.cargando = false;

        this.solicitudEnCurso = false;

        this.cdr.detectChanges();
      },
    });
  }

  get ayudantesFiltrados(): PerfilPublicoAyudante[] {
    const termino = this.normalizarTexto(this.busqueda);

    if (!termino) {
      return this.ayudantes;
    }

    return this.ayudantes.filter((ayudante) => {
      const nombreCompleto = this.normalizarTexto(`${ayudante.nombre} ${ayudante.apellido}`);

      const carrera = this.normalizarTexto(ayudante.carrera ?? '');

      const institucion = this.normalizarTexto(ayudante.institucion ?? '');

      const coincideEspecialidad = ayudante.especialidades.some((especialidad) => {
        const asignatura = this.normalizarTexto(especialidad.asignatura ?? '');

        const codigo = this.normalizarTexto(especialidad.codigo ?? '');

        return asignatura.includes(termino) || codigo.includes(termino);
      });

      return (
        nombreCompleto.includes(termino) ||
        carrera.includes(termino) ||
        institucion.includes(termino) ||
        coincideEspecialidad
      );
    });
  }

  private normalizarTexto(valor: string): string {
    return valor
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .trim();
  }
}
