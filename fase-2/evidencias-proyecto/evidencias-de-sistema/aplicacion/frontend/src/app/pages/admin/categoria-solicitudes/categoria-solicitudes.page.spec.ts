import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ChangeDetectorRef } from '@angular/core';
import { of } from 'rxjs';
import { vi } from 'vitest';
import { CategoriaSolicitudesPage } from './categoria-solicitudes.page';
import { AdministracionService } from '../../../core/services/AdministracionService';

describe('CategoriaSolicitudesPage', () => {
  let component: CategoriaSolicitudesPage;
  let obtenerCategorias: ReturnType<typeof vi.fn>;
  let detectarCambios: ReturnType<typeof vi.fn>;

  beforeEach(() => {
    detectarCambios = vi.fn();
    obtenerCategorias = vi.fn().mockReturnValue(
      of([
        {
          id_categoria: BigInt(1),
          nombre: 'Programación',
          descripcion: 'Apoyo en programación',
          esActivo: true,
          esEspecialidad: true,
        },
      ])
    );

    TestBed.configureTestingModule({
      providers: [
        { provide: AdministracionService, useValue: { obtenerCategorias } },
        { provide: ChangeDetectorRef, useValue: { detectChanges: detectarCambios } },
      ],
    });

    component = TestBed.runInInjectionContext(() => new CategoriaSolicitudesPage());
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('manually refreshes and updates the category list', () => {
    component.refrescarManual();

    expect(obtenerCategorias).toHaveBeenCalledOnce();
    expect(component.categoriasSolicitud).toHaveLength(1);
    expect(component.categoriasSolicitud[0].nombre).toBe('Programación');
    expect(component.isCargandoCategorias).toBe(false);
    expect(detectarCambios).toHaveBeenCalled();
  });
});
