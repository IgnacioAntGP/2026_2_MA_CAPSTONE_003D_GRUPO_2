import {
  ChangeDetectorRef,
  Component,
  OnInit
} from '@angular/core';

import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';

import {
  IonContent,
  IonButton,
  IonIcon,
  IonCard,
  IonCardContent,
  IonBadge
} from '@ionic/angular';

import { PostulacionService  } from '../../../core/services/PostulacionService';
import { PostulacionAyudante } from '../../../models/IPostulacionAyudante';
import { SideMenuComponent } from '../../../shared/components/side-menu/side-menu.component';

import { hammerOutline } from 'ionicons/icons';
import { addIcons } from 'ionicons';


@Component({
  selector: 'app-panel-admin',
  templateUrl: './panel-admin.page.html',
  styleUrls: ['./panel-admin.page.scss'],
  standalone: true,
  imports: [
    IonContent,
    IonButton,
    IonIcon,
    IonCard,
    IonCardContent,
    IonBadge,
    CommonModule,
    RouterLink,
    SideMenuComponent
  ]
})
export class PanelAdminPage implements OnInit {

  postulacionesPendientes: PostulacionAyudante[] = [];

  cargando: boolean = false;

  menuAbierto = false;


  constructor(
    private postulacionService: PostulacionService,
    private cdr: ChangeDetectorRef
  ) {

    addIcons({
      hammerOutline
    });

  }


  ngOnInit() {
    this.cargarPostulacionesPendientes();
  }


  cargarPostulacionesPendientes() {
    if (this.cargando) {
      return;
    }

    this.cargando = true;
    this.cdr.detectChanges();

    this.postulacionService
      .obtenerPostulacionesPendientes()
      .subscribe({

        next: (data) => {

          this.postulacionesPendientes = [...data];
          this.cargando = false;

          this.cdr.detectChanges();

        },

        error: (error) => {

          console.error(
            'Error al cargar postulaciones pendientes:',
            error
          );

          this.cargando = false;
          this.cdr.detectChanges();

        }

      });

  }
  toggleMenu() {

    this.menuAbierto = !this.menuAbierto;

  }


  cerrarMenu() {

    this.menuAbierto = false;

  }

}