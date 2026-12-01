import { ChangeDetectorRef } from '@angular/core';
import { provideHttpClient } from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting,
} from '@angular/common/http/testing';
import { ActivatedRoute, Router } from '@angular/router';
import { TestBed } from '@angular/core/testing';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { TicketService } from './core/services/ConsultaService';
import { LoginService } from './core/services/LoginService';
import { environment } from '../environments/environment';
import { IActividad } from './models/IActividad';
import { ContextoEvaluacion } from './models/IEvaluacion';
import { MisTutoria } from './models/IMisTutorias';
import { SolicitudAyudantia } from './models/ISolicitudAyudantia';
import { GestionAyudantiaPage } from './pages/ayudantia/gestion-ayudantia/gestion-ayudantia.page';
import { DetalleUsuarioPage } from './pages/admin/detalle-usuario/detalle-usuario.page';
import { SolicitudesPendientesPage } from './pages/ayudante/solicitudes-pendientes/solicitudes-pendientes.page';
import { EvaluarTutoriaPage } from './pages/estudiante/evaluar-tutoria/evaluar-tutoria.page';
import { MisAyudantiasPage } from './pages/estudiante/mis-ayudantias/mis-ayudantias.page';
import { NuevaPublicacionPage } from './pages/estudiante/nueva-publicacion/nueva-publicacion.page';
import { SolicitarAyudantePage } from './pages/estudiante/solicitar-ayudante/solicitar-ayudante.page';

describe('Flujos funcionales del Front (API HTTP simulada)', () => {
  let http: HttpTestingController;
  let routeId: string | null;
  const router = { navigate: vi.fn().mockResolvedValue(true) };
  const changeDetector = {
    markForCheck: vi.fn(),
    detectChanges: vi.fn(),
    detach: vi.fn(),
    reattach: vi.fn(),
    checkNoChanges: vi.fn(),
  };
  const activatedRoute = {
    snapshot: {
      paramMap: {
        get: (name: string) => (name === 'id' || name === 'id_ayudantia' ? routeId : null),
      },
    },
  };

  beforeEach(() => {
    localStorage.clear();
    routeId = null;
    vi.clearAllMocks();
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: ActivatedRoute, useValue: activatedRoute },
        { provide: Router, useValue: router },
        { provide: ChangeDetectorRef, useValue: changeDetector },
      ],
    });
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    http.verify();
    TestBed.resetTestingModule();
  });

  it('crea un usuario estudiante e inicia sesión con la cuenta creada', () => {
    const page = TestBed.runInInjectionContext(() => new DetalleUsuarioPage());
    page.datosUsuario = {
      nombre: 'Camila',
      apellido: 'Estudiante',
      rut: '12.345.678-5',
      email: 'camila@example.test',
      password: 'ClaveSegura123',
      roles: ['ESTUDIANTE'],
    };
    page.guardarUsuario();

    const createRequest = http.expectOne(`${environment.apiUrl}/usuarios`);
    expect(createRequest.request.method).toBe('POST');
    expect(createRequest.request.body).toMatchObject({
      nombre: 'Camila',
      email: 'camila@example.test',
      roles: ['ESTUDIANTE'],
    });
    createRequest.flush({
      id_usuario: 73,
      user_uid: 'camila-uid',
      nombre: 'Camila',
      apellido: 'Estudiante',
      rut: '12.345.678-5',
      email: 'camila@example.test',
      roles: [{ nombre: 'ESTUDIANTE' }],
      es_activo: true,
    });

    TestBed.inject(LoginService)
      .login('CAMILA@example.test', 'ClaveSegura123')
      .subscribe();
    const loginRequest = http.expectOne(`${environment.apiUrl}/auth/login`);
    expect(loginRequest.request.body).toEqual({
      correo: 'camila@example.test',
      password: 'ClaveSegura123',
    });
    loginRequest.flush({
      token: 'camila-token',
      refreshToken: 'refresh-token',
      expiresAt: Math.floor(Date.now() / 1000) + 3600,
      usuario: {
        id_usuario: 73,
        user_uid: 'camila-uid',
        nombre: 'Camila',
        apellido: 'Estudiante',
        correo: 'camila@example.test',
        roles: [{ nombre: 'ESTUDIANTE' }],
      },
    });

    expect(TestBed.inject(LoginService).obtenerIdUsuario()).toBe(73);
    expect(TestBed.inject(LoginService).obtenerToken()).toBe('camila-token');
  });

  it('publica una consulta asociada al usuario autenticado', () => {
    setSession(73, 'camila-uid', ['ESTUDIANTE']);
    const page = TestBed.runInInjectionContext(() => new NuevaPublicacionPage());
    page.titulo = 'Ayuda con cálculo';
    page.descripcion = 'Necesito practicar integrales.';
    page.idAsignatura = 12;

    page.publicarConsulta();

    const request = http.expectOne(`${environment.apiUrl}/consultas`);
    expect(request.request.method).toBe('POST');
    expect(request.request.body).toMatchObject({
      id_usuario: 73,
      id_asignatura: 12,
      titulo: 'Ayuda con cálculo',
      descripcion: 'Necesito practicar integrales.',
      estado: true,
    });
    request.flush({
      id_consulta: 501,
      id_usuario: 73,
      id_asignatura: 12,
      titulo: 'Ayuda con cálculo',
      descripcion: 'Necesito practicar integrales.',
      fecha_creacion: new Date().toISOString(),
      estado: true,
    });

    expect(router.navigate).toHaveBeenCalledWith(['/comunidad']);
  });

  it('solicita ayudantía para una consulta propia', () => {
    setSession(73, 'camila-uid', ['ESTUDIANTE']);
    routeId = '501';
    const page = TestBed.runInInjectionContext(() => new SolicitarAyudantePage());
    page.ngOnInit();

    http.expectOne(`${environment.apiUrl}/consultas/501`).flush({
      id_consulta: 501,
      id_usuario: 73,
      id_asignatura: 12,
      titulo: 'Ayuda con cálculo',
      descripcion: 'Necesito practicar integrales.',
      fecha_creacion: new Date().toISOString(),
      estado: true,
    });
    http.expectOne(`${environment.apiUrl}/categorias-solicitud`).flush([
      {
        id_categoria: 1,
        nombre: 'Apoyo general',
        descripcion: '',
        es_activo: true,
        es_especialidad: false,
      },
    ]);

    expect(page.esPropietario).toBe(true);
    page.idCategoriaSeleccionada = '1';
    page.modalidad = 'ONLINE';
    page.motivo = 'Quiero reforzar la materia.';
    page.solicitarAyudantia();

    const request = http.expectOne(`${environment.apiUrl}/solicitudes-ayudantia`);
    expect(request.request.method).toBe('POST');
    expect(request.request.body).toEqual({
      id_consulta: 501,
      modalidad: 'ONLINE',
      motivo: 'Quiero reforzar la materia.',
      id_categoria: 1,
    });
    request.flush({ id_solicitud: 801, estado: 'PENDIENTE' });
    expect(page.solicitudEnviada).toBe(true);
  });

  it('toma una solicitud pendiente como ayudante', () => {
    setSession(40, 'helper-uid', ['AYUDANTE']);
    const page = TestBed.runInInjectionContext(() => new SolicitudesPendientesPage());

    page.aceptarSolicitud(solicitudPendiente());

    const request = http.expectOne(
      `${environment.apiUrl}/solicitudes-ayudantia/801/tomar`,
    );
    expect(request.request.method).toBe('PATCH');
    request.flush({ id_solicitud: 801, estado: 'EN PROCESO' });
    expect(router.navigate).toHaveBeenCalledWith(['/ayudante/tabs/mis-ayudantias']);
  });

  it('acepta al ayudante asignado a la solicitud', () => {
    setSession(73, 'camila-uid', ['ESTUDIANTE']);
    const page = TestBed.runInInjectionContext(() => new MisAyudantiasPage());
    const tutoria = tutoriaEnProceso();
    page.tutorias = [tutoria];

    page.aceptarAyudante(801);

    const request = http.expectOne(
      `${environment.apiUrl}/solicitudes-ayudantia/801/aceptar`,
    );
    expect(request.request.method).toBe('PATCH');
    request.flush({
      solicitud: { id_solicitud: 801, estado: 'ACEPTADA' },
      ayudantia: { id_ayudantia: 901, id_solicitud: 801, estado: 'ACEPTADA' },
    });
    expect(tutoria.estado_solicitud).toBe('ACEPTADA');
  });

  it('marca como completada una actividad de la ayudantía', () => {
    setSession(40, 'helper-uid', ['AYUDANTE']);
    const page = cargarGestionAyudantia(1);
    expect(page.puedeFinalizarAyudantia).toBe(false);

    page.marcarComoCompletada(page.actividades[0]);

    const updateRequest = http.expectOne(
      `${environment.apiUrl}/ayudantias/901/actividades/1001`,
    );
    expect(updateRequest.request.method).toBe('PATCH');
    expect(updateRequest.request.body).toEqual({ idEstadoActividad: 3 });
    updateRequest.flush({ mensaje: 'Estado actualizado' });
    http.expectOne(`${environment.apiUrl}/ayudantias/901/actividades`).flush([
      actividad(3),
    ]);

    expect(page.puedeFinalizarAyudantia).toBe(true);
    expect(page.actividades[0].idEstadoActividad).toBe(3);
  });

  it('finaliza la ayudantía cuando sus actividades están completadas', () => {
    setSession(40, 'helper-uid', ['AYUDANTE']);
    const page = cargarGestionAyudantia(3);
    expect(page.puedeFinalizarAyudantia).toBe(true);

    page.finalizarAyudantia();

    const request = http.expectOne(
      `${environment.apiUrl}/solicitudes-ayudantia/801/resolver`,
    );
    expect(request.request.method).toBe('PATCH');
    request.flush({
      solicitud: { id_solicitud: 801, estado: 'RESUELTA' },
      ayudantia: { id_ayudantia: 901, estado: 'FINALIZADA' },
    });

    expect(page.ayudantiaFinalizada).toBe(true);
  });

  it('registra una evaluación para la ayudantía finalizada', () => {
    setSession(73, 'camila-uid', ['ESTUDIANTE']);
    routeId = '901';
    const page = TestBed.runInInjectionContext(() => new EvaluarTutoriaPage());
    page.ngOnInit();
    http.expectOne(`${environment.apiUrl}/evaluaciones/ayudantia/901`).flush(contextoEvaluacion());

    expect(page.contexto?.puedeEvaluar).toBe(true);
    page.seleccionarValoracion(5);
    page.comentario = 'Explicó claramente.';
    page.enviarEvaluacion();

    const request = http.expectOne(`${environment.apiUrl}/evaluaciones`);
    expect(request.request.method).toBe('POST');
    expect(request.request.body).toEqual({
      id_ayudantia: 901,
      valoracion: 5,
      comentario: 'Explicó claramente.',
    });
    request.flush({
      evaluacion: {
        idEvaluacion: 1,
        idAyudantia: 901,
        valoracion: 5,
        comentario: 'Explicó claramente.',
        fechaEvaluacion: new Date().toISOString(),
      },
      mensaje: 'Evaluación registrada con éxito',
    });

    expect(page.contexto?.puedeEvaluar).toBe(false);
    expect(page.mensajeExito).toBe('Evaluación registrada con éxito');
  });

  function cargarGestionAyudantia(estadoActividad: number): GestionAyudantiaPage {
    routeId = '901';
    const page = TestBed.runInInjectionContext(() => new GestionAyudantiaPage());
    page.ngOnInit();

    http.expectOne(`${environment.apiUrl}/ayudantias/901/actividades`).flush([
      actividad(estadoActividad),
    ]);
    http.expectOne(`${environment.apiUrl}/ayudantias/901`).flush({
      ayudantia: { id_ayudantia: 901, id_solicitud: 801, estado: 'EN_CURSO' },
      mensaje: 'Detalle cargado',
    });
    http.expectOne(`${environment.apiUrl}/categorias-actividades`).flush([]);
    return page;
  }
});

function setSession(idUsuario: number, userUid: string, roles: string[]): void {
  localStorage.setItem(
    'entrepares_session',
    JSON.stringify({
      token: `${userUid}-token`,
      refreshToken: 'refresh-token',
      expiresAt: Math.floor(Date.now() / 1000) + 3600,
      usuario: {
        id_usuario: idUsuario,
        user_uid: userUid,
        nombre: idUsuario === 73 ? 'Camila' : 'Ayudante',
        apellido: 'Prueba',
        correo: `${userUid}@example.test`,
        roles: roles.map((nombre) => ({ nombre })),
      },
    }),
  );
}

function solicitudPendiente(): SolicitudAyudantia {
  return {
    id_solicitud: 801,
    id_consulta: 501,
    id_categoria: 1,
    id_asignatura: 12,
    asignatura: 'Cálculo',
    modalidad: 'ONLINE',
    titulo_duda: 'Ayuda con cálculo',
    duda: 'Ayuda con cálculo',
    descripcion_duda: 'Necesito apoyo con integrales.',
    descripcion: 'Necesito apoyo con integrales.',
    estado: 'PENDIENTE',
    estudiante: 'Camila Estudiante',
    nombre_estudiante: 'Camila Estudiante',
    categoria_nombre: 'Apoyo general',
  };
}

function tutoriaEnProceso(): MisTutoria {
  return {
    id_solicitud: 801,
    id_consulta: 501,
    titulo: 'Ayuda con cálculo',
    asignatura: 'Cálculo',
    modalidad: 'ONLINE',
    fecha_solicitud: new Date().toISOString(),
    estado_solicitud: 'EN PROCESO',
    motivo: 'Necesito apoyo con integrales.',
    ayudante: 'Ayudante Prueba',
    ayudantia: null,
  };
}

function actividad(idEstadoActividad: number): IActividad {
  const completada = idEstadoActividad === 3;
  return {
    idActividad: 1001,
    idAyudantia: 901,
    idCategoria: 1,
    idEstadoActividad,
    categoria: 'Ejercicios',
    nombreActividad: 'Resolver ejercicios',
    descripcion: 'Práctica de integrales.',
    estado: completada ? 'Completada' : 'Pendiente',
    esActivo: true,
    fechaCreacion: new Date(),
    fechaModificacion: null,
    fechaCompletado: completada ? new Date().toISOString() : null,
  };
}

function contextoEvaluacion(): ContextoEvaluacion {
  return {
    ayudantia: {
      idAyudantia: 901,
      idSolicitud: 801,
      estado: 'FINALIZADA',
      fechaInicio: new Date().toISOString(),
      fechaFin: new Date().toISOString(),
    },
    consulta: {
      idConsulta: 501,
      titulo: 'Ayuda con cálculo',
      descripcion: 'Necesito practicar integrales.',
      asignatura: 'Cálculo',
    },
    ayudante: { idAyudante: 400, idUsuario: 40, nombre: 'Ayudante Prueba' },
    actividades: [],
    evaluacion: null,
    puedeEvaluar: true,
  };
}
