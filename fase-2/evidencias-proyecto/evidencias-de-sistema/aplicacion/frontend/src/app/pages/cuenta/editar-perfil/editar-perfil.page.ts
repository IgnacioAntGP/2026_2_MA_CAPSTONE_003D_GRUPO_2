import { ChangeDetectorRef, Component, OnInit, inject } from '@angular/core';

import { FormsModule } from '@angular/forms';

import {
  IonContent,
  IonButton,
  IonCard,
  IonCardContent,
  IonInput,
  IonSelect,
  IonSelectOption,
} from '@ionic/angular';

import { Router, RouterLink } from '@angular/router';

import { TicketService } from '../../../core/services/ConsultaService';
import { PerfilUsuario } from '../../../models/IPerfil';
import { SideMenuComponent } from '../../../shared/components/side-menu/side-menu.component';
import { LoginService } from '../../../core/services/LoginService';

@Component({
  selector: 'app-editar-perfil',
  templateUrl: './editar-perfil.page.html',
  styleUrls: ['./editar-perfil.page.scss'],
  standalone: true,
  imports: [
    FormsModule,
    RouterLink,
    IonContent,
    IonButton,
    IonCard,
    IonCardContent,
    IonInput,
    IonSelect,
    IonSelectOption,
    SideMenuComponent,
  ],
})
export class EditarPerfilPage implements OnInit {
  private ticketService = inject(TicketService);
  private router = inject(Router);
  private cdr = inject(ChangeDetectorRef);
  private loginService = inject(LoginService);

  perfil?: PerfilUsuario;
  idUsuarioActual: number | null = null;

  carrera = '';

  semestre: number | null = null;

  institucion = '';

  /** Inserted by Angular inject() migration for backwards compatibility */
  constructor(...args: unknown[]);

  constructor() {}

  ngOnInit() {
    this.cargarPerfil();
  }

  private obtenerIdUsuarioSession(): number | null {
    const idUsuario = this.loginService.obtenerIdUsuario();

    if (!idUsuario) {
      console.warn('Error al obtener el ID del usuario.');
      return null;
    }

    return idUsuario;
  }

  cargarPerfil() {
    const idUsuario = this.obtenerIdUsuarioSession();

    if (!idUsuario) {
      return;
    }

    this.idUsuarioActual = idUsuario;

    this.ticketService.obtenerPerfil().subscribe({
      next: (data) => {
        this.perfil = data;

        this.carrera = data.estudiante?.carrera ?? '';

        this.semestre = data.estudiante?.semestre ?? null;

        this.institucion = data.estudiante?.institucion ?? '';

        this.cdr.markForCheck();

        console.log('Perfil cargado para edición:', data);
      },

      error: (error) => {
        console.error('Error al cargar perfil:', error);
      },
    });
  }

  guardarCambios() {
    const idUsuario = this.obtenerIdUsuarioSession();

    if (!idUsuario) {
      return;
    }

    if (!this.carrera.trim() || !this.semestre || !this.institucion.trim()) {
      console.warn('Faltan campos obligatorios');
      return;
    }

    this.ticketService
      .actualizarPerfil(this.carrera.trim(), this.semestre, this.institucion.trim())
      .subscribe({
        next: (respuesta) => {
          console.log('Perfil actualizado:', respuesta);

          this.router.navigate(['/mi-perfil']);
        },

        error: (error) => {
          console.error('Error al actualizar perfil:', error);
        },
      });
  }
}
