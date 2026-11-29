import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { map, Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { CategoriaSolicitud, NuevaCategoriaSolicitud } from '../../models/ICategoriaSolicitud';

export interface AyudantesPorEspecialidad {
  id_asignatura: number;
  especialidad: string;
  codigo: string | null;
  total_ayudantes: number;
}

export interface EstadisticasAdministracion {
  ayudantes_registrados: number;
  consultas_activas: number;
  ayudantias_finalizadas: number;
  especialidades_cubiertas: number;
  ayudantes_por_especialidad: AyudantesPorEspecialidad[];
}

interface CategoriaSolicitudApiResponse {
  id_categoria: number | string;
  nombre: string;
  descripcion: string | null;
  es_activo: boolean;
}

@Injectable({
  providedIn: 'root',
})
export class AdministracionService {
  private http = inject(HttpClient);

  private apiUrl = environment.apiUrl;

  /** Inserted by Angular inject() migration for backwards compatibility */
  constructor(...args: unknown[]);

  constructor() {}

  obtenerCategorias(): Observable<CategoriaSolicitud[]> {
    return this.http
      .get<CategoriaSolicitudApiResponse[]>(`${this.apiUrl}/categorias-solicitud`)
      .pipe(map((items) => items.map((categoria) => this.mapearCategoria(categoria))));
  }

  crearCategoria(payload: NuevaCategoriaSolicitud): Observable<CategoriaSolicitud> {
    const body = {
      nombre: payload.nombre,
      descripcion: payload.descripcion,
      es_activo: payload.esActivo ?? true,
    };

    return this.http
      .post<{ categoria: CategoriaSolicitudApiResponse }>(
        `${this.apiUrl}/categorias-solicitud`,
        body
      )
      .pipe(map((res) => this.mapearCategoria(res.categoria)));
  }

  actualizarCategoria(
    idCategoria: bigint,
    payload: Partial<Pick<NuevaCategoriaSolicitud, 'nombre' | 'descripcion'>>
  ): Observable<CategoriaSolicitud> {
    const body: { nombre?: string; descripcion?: string } = {};

    if (payload.nombre !== undefined) body.nombre = payload.nombre;
    if (payload.descripcion !== undefined) body.descripcion = payload.descripcion;

    return this.http
      .patch<CategoriaSolicitudApiResponse>(
        `${this.apiUrl}/categorias-solicitud/${idCategoria.toString()}`,
        body
      )
      .pipe(map((categoria) => this.mapearCategoria(categoria)));
  }

  cambiarEstadoCategoria(
    idCategoria: bigint,
    esActivo: boolean
  ): Observable<CategoriaSolicitud> {
    return this.http
      .patch<CategoriaSolicitudApiResponse>(
        `${this.apiUrl}/categorias-solicitud/${idCategoria.toString()}/estado`,
        { es_activo: esActivo }
      )
      .pipe(map((categoria) => this.mapearCategoria(categoria)));
  }

  obtenerEstadisticas(): Observable<EstadisticasAdministracion> {
    return this.http.get<EstadisticasAdministracion>(`${this.apiUrl}/administracion/estadisticas`);
  }

  private mapearCategoria(categoria: CategoriaSolicitudApiResponse): CategoriaSolicitud {
    return {
      id_categoria: BigInt(categoria.id_categoria),
      nombre: categoria.nombre,
      descripcion: categoria.descripcion ?? '',
      esActivo: categoria.es_activo,
    };
  }
}
