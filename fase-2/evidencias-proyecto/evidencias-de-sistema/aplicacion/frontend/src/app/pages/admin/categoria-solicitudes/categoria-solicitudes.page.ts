import { CategoriaSolicitud, NuevaCategoriaSolicitud } from '../../../models/ICategoriaSolicitud';

import { Component, OnInit, ChangeDetectorRef, inject } from '@angular/core';

import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';

import {
  IonContent,
  IonGrid,
  IonRow,
  IonCol,
  IonNote,
  IonButton,
  IonIcon,
  IonBadge,
  IonModal,
  IonCard,
  IonCardContent,
  IonHeader,
  IonToolbar,
  IonTitle,
  IonButtons,
  IonInput,
  IonTextarea,
  IonCheckbox,
} from '@ionic/angular';

import { addIcons } from 'ionicons';

import {
  trashOutline,
  createOutline,
  checkmarkOutline,
  addOutline,
  refreshOutline,
} from 'ionicons/icons';

import { AdministracionService } from '../../../core/services/AdministracionService';
import { SideMenuComponent } from '../../../shared/components/side-menu/side-menu.component';

@Component({
  selector: 'app-categoria-solicitudes',
  templateUrl: './categoria-solicitudes.page.html',
  styleUrls: ['./categoria-solicitudes.page.scss'],
  standalone: true,
  imports: [
    FormsModule,
    RouterLink,
    IonContent,
    IonGrid,
    IonRow,
    IonCol,
    IonNote,
    IonButton,
    IonIcon,
    IonBadge,
    IonModal,
    IonCard,
    IonCardContent,
    IonHeader,
    IonToolbar,
    IonTitle,
    IonButtons,
    IonInput,
    IonTextarea,
    IonCheckbox,
    SideMenuComponent,
  ],
})
export class CategoriaSolicitudesPage implements OnInit {
  private adminService = inject(AdministracionService);
  private cdr = inject(ChangeDetectorRef);

  isModalOpen = false;
  isCargandoCategorias = false;
  isGuardando = false;
  errorCategoria = '';
  categoriaEditando: CategoriaSolicitud | null = null;

  nuevaCategoria = {
    nombre: '',
    descripcion: '',
    esEspecialidad: false,
  };

  public categoriasSolicitud: CategoriaSolicitud[] = [];

  filtroEstado: 'todos' | 'activas' | 'inactivas' = 'todos';

  /** Inserted by Angular inject() migration for backwards compatibility */
  constructor(...args: unknown[]);

  constructor() {
    addIcons({
      trashOutline,
      createOutline,
      checkmarkOutline,
      addOutline,
      refreshOutline,
    });
  }

  ngOnInit() {
    this.refrescarCategorias();
  }

  filtrarPorEstado(estado: 'todos' | 'activas' | 'inactivas') {
    this.filtroEstado = estado;
  }

  refrescarCategorias() {
    if (this.isCargandoCategorias) {
      return;
    }

    this.isCargandoCategorias = true;
    this.errorCategoria = '';

    this.adminService.obtenerCategorias().subscribe({
      next: (data: CategoriaSolicitud[]) => {
        this.categoriasSolicitud = Array.isArray(data) ? [...data] : [];
        this.isCargandoCategorias = false;
        this.cdr.detectChanges();
      },

      error: (error) => {
        console.error('Error al refrescar las nuevas categorias:', error);
        this.isCargandoCategorias = false;
        this.errorCategoria = 'No fue posible cargar las categorías.';
        this.cdr.detectChanges();
      },
    });
  }

  refrescarManual() {
    this.refrescarCategorias();
    this.cdr.detectChanges();
  }

  get categoriasVisibles(): CategoriaSolicitud[] {
    if (this.filtroEstado === 'activas') {
      return this.categoriasSolicitud.filter((c) => c.esActivo);
    }

    if (this.filtroEstado === 'inactivas') {
      return this.categoriasSolicitud.filter((c) => !c.esActivo);
    }

    return this.categoriasSolicitud;
  }

  editarCategoria(cat: CategoriaSolicitud) {
    this.categoriaEditando = cat;
    this.nuevaCategoria = {
      nombre: cat.nombre,
      descripcion: cat.descripcion,
      esEspecialidad: cat.esEspecialidad,
    };
    this.errorCategoria = '';
    this.isModalOpen = true;
  }

  alternarEstadoCategoria(id: bigint) {
    const categoria = this.categoriasSolicitud.find((c) => c.id_categoria === id);

    if (!categoria) {
      return;
    }

    this.errorCategoria = '';
    this.adminService.cambiarEstadoCategoria(id, !categoria.esActivo).subscribe({
      next: (categoriaActualizada) => {
        this.reemplazarCategoria(categoriaActualizada);
        this.cdr.markForCheck();
      },
      error: (error) => {
        console.error('Error al cambiar el estado de la categoría:', error);
        this.errorCategoria = 'No fue posible cambiar el estado de la categoría.';
        this.cdr.markForCheck();
      },
    });
  }

  crearNuevaCategoria() {
    this.categoriaEditando = null;
    this.nuevaCategoria = {
      nombre: '',
      descripcion: '',
      esEspecialidad: false,
    };
    this.errorCategoria = '';

    this.isModalOpen = true;
  }

  cerrarModal() {
    this.isModalOpen = false;
    this.categoriaEditando = null;
    this.errorCategoria = '';

    this.cdr.markForCheck();
  }

  guardarCategoria() {
    const nombre = this.nuevaCategoria.nombre.trim();

    const descripcion = this.nuevaCategoria.descripcion.trim();

    if (!nombre || !descripcion) {
      return;
    }

    const payload: NuevaCategoriaSolicitud = {
      nombre,
      descripcion,
      esEspecialidad: this.nuevaCategoria.esEspecialidad,
    };

    this.isGuardando = true;
    this.errorCategoria = '';
    const guardado = this.categoriaEditando
      ? this.adminService.actualizarCategoria(this.categoriaEditando.id_categoria, payload)
      : this.adminService.crearCategoria(payload);

    guardado.subscribe({
      next: (categoriaGuardada) => {
        if (this.categoriaEditando) {
          this.reemplazarCategoria(categoriaGuardada);
        } else {
          this.categoriasSolicitud = [categoriaGuardada, ...this.categoriasSolicitud];
        }

        this.isGuardando = false;
        this.cerrarModal();
        this.cdr.markForCheck();
      },
      error: (error) => {
        console.error('Error al guardar la categoría:', error);
        this.isGuardando = false;
        this.errorCategoria = 'No fue posible guardar la categoría.';
        this.cdr.markForCheck();
      },
    });
  }

  private reemplazarCategoria(categoriaActualizada: CategoriaSolicitud) {
    this.categoriasSolicitud = this.categoriasSolicitud.map((categoria) =>
      categoria.id_categoria === categoriaActualizada.id_categoria
        ? categoriaActualizada
        : categoria
    );
  }
}
