import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { ICategoriaActividad } from '../../models/ICategoriaActividad';

@Injectable({
  providedIn: 'root',
})
export class CategoriaActividadService {
  private http = inject(HttpClient);

  private apiUrl = environment.apiUrl;

  /** Inserted by Angular inject() migration for backwards compatibility */
  constructor(...args: unknown[]);

  constructor() {}

  obtenerCategoriasActividad(): Observable<ICategoriaActividad[]> {
    return this.http.get<ICategoriaActividad[]>(
      `${this.apiUrl}/categorias-actividades`
    );
  }
}
