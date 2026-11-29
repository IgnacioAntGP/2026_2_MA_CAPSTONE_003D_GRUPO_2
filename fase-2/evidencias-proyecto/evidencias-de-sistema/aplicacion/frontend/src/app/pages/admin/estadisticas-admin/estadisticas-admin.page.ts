import { ChangeDetectorRef, Component, OnInit, inject } from '@angular/core';

import { RouterLink } from '@angular/router';

import { IonContent, IonSpinner, IonButton } from '@ionic/angular';

import {
  AdministracionService
} from '../../../core/services/AdministracionService';

import { EstadisticasAdministracion } from '../../../models/IEstadisticasAdmin';

import { SideMenuComponent } from '../../../shared/components/side-menu/side-menu.component';

@Component({
  selector: 'app-estadisticas-admin',
  templateUrl: './estadisticas-admin.page.html',
  styleUrls: ['./estadisticas-admin.page.scss'],
  standalone: true,
  imports: [RouterLink, IonContent, IonSpinner, SideMenuComponent, IonButton],
})
export class EstadisticasAdminPage implements OnInit {
  private administracionService = inject(AdministracionService);
  private cdr = inject(ChangeDetectorRef);

  estadisticas: EstadisticasAdministracion = {
    ayudantes_registrados: 0,
    consultas_activas: 0,
    ayudantias_finalizadas: 0,
    especialidades_cubiertas: 0,
    ayudantes_por_especialidad: [],
  };

  cargando = false;

  errorCarga = false;

  private solicitudEnCurso = false;

  /** Inserted by Angular inject() migration for backwards compatibility */
  constructor(...args: unknown[]);

  constructor() {}

  ngOnInit() {
    this.cargarEstadisticas();
  }

  cargarEstadisticas() {
    // Evita realizar dos solicitudes al mismo tiempo
    if (this.solicitudEnCurso) {
      return;
    }

    this.solicitudEnCurso = true;
    this.cargando = true;
    this.cdr.detectChanges();

    this.administracionService.obtenerEstadisticas().subscribe({
      next: (data) => {
        this.estadisticas = {
          ...data,
          ayudantes_por_especialidad: Array.isArray(data.ayudantes_por_especialidad)
            ? [...data.ayudantes_por_especialidad]
            : [],
        };

        this.errorCarga = false;
        this.cargando = false;
        this.solicitudEnCurso = false;

        this.cdr.detectChanges();
      },

      error: (error) => {
        console.error('Error al cargar estadísticas de administración:', error);

        this.errorCarga = true;
        this.cargando = false;
        this.solicitudEnCurso = false;

        this.cdr.detectChanges();
      },
    });
  }
}
