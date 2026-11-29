import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

import { environment } from '../../../environments/environment';

import {
  ContextoEvaluacion,
  CrearEvaluacionPayload,
  CrearEvaluacionResponse
} from '../../models/IEvaluacion';

@Injectable({
  providedIn: 'root'
})
export class EvaluacionService {
  private apiUrl = environment.apiUrl;

  constructor(
    private http: HttpClient
  ) {}

  obtenerContextoEvaluacion(
    idAyudantia: number
  ): Observable<ContextoEvaluacion> {

    return this.http.get<ContextoEvaluacion>(
      `${this.apiUrl}/evaluaciones/ayudantia/${idAyudantia}`
    );
  }

  crearEvaluacion(
    payload: CrearEvaluacionPayload
  ): Observable<CrearEvaluacionResponse> {

    return this.http.post<CrearEvaluacionResponse>(
      `${this.apiUrl}/evaluaciones`,
      payload
    );
  }
}