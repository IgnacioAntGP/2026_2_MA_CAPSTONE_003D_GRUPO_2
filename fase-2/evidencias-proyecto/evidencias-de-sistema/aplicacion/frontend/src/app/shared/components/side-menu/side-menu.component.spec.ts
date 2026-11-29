import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { AyudantiaService } from '../../../core/services/AyudantiaService';
import { AyudanteService } from '../../../core/services/AyudanteService';
import { LoginService } from '../../../core/services/LoginService';
import { NotificacionService } from '../../../core/services/NotificacionService';
import { RolAuth } from '../../../models/IAuth';
import { SideMenuComponent } from './side-menu.component';

const loginServiceMock = {
  obtenerRoles: vi.fn((): RolAuth[] => []),
  obtenerIdUsuario: vi.fn((): number | null => null),
  cerrarSesion: vi.fn(),
};

describe('SideMenuComponent', () => {
  beforeEach(async () => {
    vi.clearAllMocks();

    await TestBed.configureTestingModule({
      imports: [SideMenuComponent],
      providers: [
        provideRouter([]),
        { provide: LoginService, useValue: loginServiceMock },
        { provide: NotificacionService, useValue: {} },
        { provide: AyudanteService, useValue: {} },
        { provide: AyudantiaService, useValue: {} },
      ],
    }).compileComponents();
  });

  function renderMenuForRoles(roles: RolAuth[]): string {
    loginServiceMock.obtenerRoles.mockReturnValue(roles);

    const fixture = TestBed.createComponent(SideMenuComponent);
    fixture.componentInstance.menuAbierto = true;
    fixture.detectChanges();

    return fixture.nativeElement.textContent;
  }

  it('hides role-specific sections from a student', () => {
    const text = renderMenuForRoles([
      { id_rol: 1, nombre: 'ESTUDIANTE', descripcion: '' },
    ]);

    expect(text).not.toContain('Panel del Ayudante');
    expect(text).not.toContain('Panel del Administrador');
  });

  it('shows the assistant section only to assistants', () => {
    const text = renderMenuForRoles([
      { id_rol: 2, nombre: 'AYUDANTE', descripcion: '' },
    ]);

    expect(text).toContain('Panel del Ayudante');
    expect(text).not.toContain('Panel del Administrador');
  });

  it('shows the administration section only to administrators', () => {
    const text = renderMenuForRoles([
      { id_rol: 3, nombre: 'ADMINISTRADOR', descripcion: '' },
    ]);

    expect(text).not.toContain('Panel del Ayudante');
    expect(text).toContain('Panel del Administrador');
  });
});
