import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { AsignaturaNotificacion, AyudanteActualNotificacion, ConsultaNotificacion, Notificacion, RespuestaMarcarLeida, RespuestaNoLeidas, SolicitudNotificacion, UsuarioOrigenNotificacion } from '../../models/INotificacion'

@Injectable({
  providedIn: 'root'
})
export class NotificacionService {

  private apiUrl =
    environment.apiUrl;


  constructor(
    private http: HttpClient
  ) {}


  // Obtener todas las notificaciones del usuario
  obtenerPorUsuario(
    idUsuario: number
  ): Observable<Notificacion[]> {

    return this.http.get<Notificacion[]>(
      `${this.apiUrl}/notificaciones/usuario/${idUsuario}`
    );
  }


  // Obtener cantidad de notificaciones no leídas
  contarNoLeidas(
    idUsuario: number
  ): Observable<RespuestaNoLeidas> {

    return this.http.get<RespuestaNoLeidas>(
      `${this.apiUrl}/notificaciones/usuario/${idUsuario}/no-leidas`
    );
  }


  // Marcar una notificación como leída
  marcarComoLeida(
    idNotificacion: number,
    idUsuario: number
  ): Observable<RespuestaMarcarLeida> {

    return this.http.patch<RespuestaMarcarLeida>(
      `${this.apiUrl}/notificaciones/${idNotificacion}/leer`,
      {
        id_usuario: idUsuario
      }
    );
  }

}

export { Notificacion };
