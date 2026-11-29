import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

@Injectable({
  providedIn: 'root',
})
export class CategoriaSolicitudService {
  private http = inject(HttpClient);

  private apiUrl = environment.apiUrl;

  /** Inserted by Angular inject() migration for backwards compatibility */
  constructor(...args: unknown[]);

  constructor() {}

  listarCategoriasSolicitud(): Observable<{ id_categoria: number; nombre: string }[]> {
    return this.http.get<any[]>(`${this.apiUrl}/categorias-solicitud`);
  }
}
