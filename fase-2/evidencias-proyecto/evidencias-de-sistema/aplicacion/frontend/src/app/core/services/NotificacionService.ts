import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Notificacion, RespuestaMarcarLeida, RespuestaNoLeidas } from '../../models/INotificacion';

@Injectable({
  providedIn: 'root',
})
export class NotificacionService {
  private http = inject(HttpClient);

  private apiUrl = environment.apiUrl;

  /** Inserted by Angular inject() migration for backwards compatibility */
  constructor(...args: unknown[]);

  constructor() {}

  // Obtener todas las notificaciones del usuario
  obtenerPorUsuario(idUsuario: number): Observable<Notificacion[]> {
    return this.http.get<Notificacion[]>(`${this.apiUrl}/notificaciones/usuario/${idUsuario}`);
  }

  // Obtener cantidad de notificaciones no leídas
  contarNoLeidas(idUsuario: number): Observable<RespuestaNoLeidas> {
    return this.http.get<RespuestaNoLeidas>(
      `${this.apiUrl}/notificaciones/usuario/${idUsuario}/no-leidas`
    );
  }

  // Marcar una notificación como leída
  marcarComoLeida(idNotificacion: number, idUsuario: number): Observable<RespuestaMarcarLeida> {
    return this.http.patch<RespuestaMarcarLeida>(
      `${this.apiUrl}/notificaciones/${idNotificacion}/leer`,
      {
        id_usuario: idUsuario,
      }
    );
  }
}

export { Notificacion };
