import { ChangeDetectorRef, Component, OnInit, inject } from '@angular/core';

import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';

import { IonContent, IonButton, IonCard, IonCardContent, IonBadge } from '@ionic/angular';

import { TicketService } from '../../../core/services/ConsultaService';
import { PerfilUsuario } from '../../../models/IPerfil';
import { SideMenuComponent } from '../../../shared/components/side-menu/side-menu.component';

import { LoginService } from '../../../core/services/LoginService';

@Component({
  selector: 'app-mi-perfil',
  templateUrl: './mi-perfil.page.html',
  styleUrls: ['./mi-perfil.page.scss'],
  standalone: true,
  imports: [
    CommonModule,
    RouterLink,

    IonContent,
    IonButton,
    IonCard,
    IonCardContent,
    IonBadge,

    SideMenuComponent,
  ],
})
export class MiPerfilPage implements OnInit {
  private ticketService = inject(TicketService);
  private cdr = inject(ChangeDetectorRef);
  private loginService = inject(LoginService);

  perfil?: PerfilUsuario;

  idUsuarioActual: number | null = null;

  /** Inserted by Angular inject() migration for backwards compatibility */
  constructor(...args: unknown[]);

  constructor() {}

  ngOnInit() {
    this.cargarPerfil();
  }

  cargarPerfil() {
    const idUsuario = this.loginService.obtenerIdUsuario();

    if (!idUsuario) {
      console.warn('No hay un usuario autenticado en la sesión.');
      return;
    }

    this.ticketService.obtenerPerfil().subscribe({
      next: (data) => {
        this.perfil = data;
        this.cdr.markForCheck();
      },
      error: (error) => {
        console.error('Error al cargar perfil:', error);
      },
    });
  }
}
