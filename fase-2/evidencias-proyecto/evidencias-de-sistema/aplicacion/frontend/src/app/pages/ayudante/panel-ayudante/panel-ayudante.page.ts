import { Component, OnInit, ChangeDetectorRef, inject } from '@angular/core';

import { RouterLink } from '@angular/router';

import {
  IonContent,
  IonCard,
  IonCardContent,
  IonBadge,
  IonButton,
  IonList,
  IonItem,
  IonLabel,
  IonChip,
} from '@ionic/angular';

import { AyudantiaService } from '../../../core/services/AyudantiaService';

import { PublicacionComunidad } from '../../../models/ISolicitudAyudantia';

import { SideMenuComponent } from '../../../shared/components/side-menu/side-menu.component';

import { LoginService } from '../../../core/services/LoginService';
import { UsuarioAutenticado } from '../../../models/IAuth';
import { AyudanteService } from '../../../core/services/AyudanteService';
import { EspecialidadAyudante } from '../../../models/IEspecialidadAyudante';

@Component({
  selector: 'app-panel-ayudante',
  templateUrl: './panel-ayudante.page.html',
  styleUrls: ['./panel-ayudante.page.scss'],
  standalone: true,
  imports: [
    RouterLink,
    IonContent,
    IonCard,
    IonCardContent,
    IonBadge,
    IonButton,
    IonList,
    IonItem,
    IonLabel,
    IonChip,
    SideMenuComponent,
  ],
})
export class PanelAyudantePage implements OnInit {
  private ayudantiaService = inject(AyudantiaService);
  private cdr = inject(ChangeDetectorRef);
  private loginService = inject(LoginService);
  private ayudanteService = inject(AyudanteService);

  usuarioAyudante: UsuarioAutenticado | null = null;

  metricas = {
    pendientes: 0,
    activas: 0,
    finalizadas: 0,
    evaluacion: 'N/A',
  };

  reputacionBaja = false;

  contactosAdministradores: string[] = [];

  cargandoContactosAdministradores = false;

  errorContactosAdministradores = false;

  publicacionesComunidad: PublicacionComunidad[] = [];

  especialidades: EspecialidadAyudante[] = [];

  cargandoEspecialidades = false;

  errorEspecialidades = false;

  /** Inserted by Angular inject() migration for backwards compatibility */
  constructor(...args: unknown[]);

  constructor() {}

  ngOnInit() {
    this.usuarioAyudante = null;
    this.publicacionesComunidad = [];
    this.cdr.detectChanges();
  }

  ionViewWillEnter() {
    this.usuarioAyudante = null;
    this.publicacionesComunidad = [];
    this.especialidades = [];
    this.cargandoEspecialidades = false;
    this.errorEspecialidades = false;
    this.metricas.evaluacion = 'N/A';
    this.reputacionBaja = false;
    this.contactosAdministradores = [];
    this.cargandoContactosAdministradores = false;
    this.errorContactosAdministradores = false;
    this.cargarMetaData();
  }

  private obtenerIdUsuarioSession(): number | null {
    const idUsuario = this.loginService.obtenerIdUsuario();

    if (!idUsuario) {
      console.warn('Error al obtener el ID del usuario en sesión.');
      return null;
    }

    return idUsuario;
  }

  cargarMetaData() {
    this.usuarioAyudante = this.loginService.obtenerUsuario();
    const idUsuario = this.obtenerIdUsuarioSession();

    this.ayudantiaService.obtenerPublicacionesComunidad().subscribe({
      next: (data) => {
        this.publicacionesComunidad = data.slice(0, 3);
        this.cdr.markForCheck();
        this.cdr.detectChanges();
      },
      error: (error) => {
        console.error('Error comunidad:', error);
      },
    });

    this.ayudantiaService.obtenerSolicitudesDisponibles().subscribe({
      next: (data) => {
        this.metricas.pendientes = data.length;
        this.cdr.markForCheck();
        this.cdr.detectChanges();
      },
      error: (error) => {
        console.error('Error disponibles:', error);
      },
    });

    if (!idUsuario) {
      this.metricas.activas = 0;
      this.cdr.markForCheck();
      this.cdr.detectChanges();
      return;
    }

    this.ayudantiaService.obtenerMisAyudantias(idUsuario).subscribe({
      next: (data) => {
        this.metricas.activas = data.filter(
          (solicitud) => solicitud.estado === 'EN PROCESO' || solicitud.estado === 'ACEPTADA'
        ).length;

        this.cdr.markForCheck();
        this.cdr.detectChanges();
      },
      error: (error) => {
        console.error('Error mis ayudantías:', error);
      },
    });

    this.cargandoEspecialidades = true;
    this.ayudanteService.obtenerPerfilPublico(idUsuario).subscribe({
      next: (perfil) => {
        this.especialidades = perfil.especialidades || [];
        this.cargandoEspecialidades = false;

        const stats = perfil?.estadisticas;

        if (stats) {
          this.metricas.finalizadas = stats.ayudantias_finalizadas ?? 0;
          const puntosReputacion = Number(stats.puntos_reputacion);
          this.metricas.evaluacion = Number.isFinite(puntosReputacion)
            ? puntosReputacion.toFixed(1)
            : 'N/A';
          this.reputacionBaja = Number.isFinite(puntosReputacion) && puntosReputacion <= 3.1;

          if (this.reputacionBaja) {
            this.cargarCorreosAdministradores();
          }
        }

        this.cdr.markForCheck();
        this.cdr.detectChanges();
      },
      error: (error) => {
        this.cargandoEspecialidades = false;
        this.errorEspecialidades = true;
        console.error('Error al cargar estadísticas del perfil:', error);
        this.cdr.markForCheck();
        this.cdr.detectChanges();
      },
    });
  }

  private cargarCorreosAdministradores() {
    this.cargandoContactosAdministradores = true;
    this.errorContactosAdministradores = false;

    this.ayudanteService.obtenerCorreosAdministradores().subscribe({
      next: (correos) => {
        this.contactosAdministradores = correos;
        this.cargandoContactosAdministradores = false;
        this.cdr.detectChanges();
      },
      error: (error) => {
        console.error('Error al cargar correos de administradores:', error);
        this.errorContactosAdministradores = true;
        this.cargandoContactosAdministradores = false;
        this.cdr.detectChanges();
      },
    });
  }
}
