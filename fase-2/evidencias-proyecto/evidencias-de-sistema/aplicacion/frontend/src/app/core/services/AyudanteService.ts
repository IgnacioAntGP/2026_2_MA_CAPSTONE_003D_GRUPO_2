import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { map, Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { PerfilPublicoAyudante, RespuestaPerfilPublicoAyudante } from '../../models/IAyudante';

@Injectable({
  providedIn: 'root',
})
export class AyudanteService {
  private apiUrl = environment.apiUrl;
  private http = inject(HttpClient);

  obtenerTodos(): Observable<PerfilPublicoAyudante[]> {
    return this.http.get<PerfilPublicoAyudante[]>(`${this.apiUrl}/ayudantes`);
  }

  obtenerCorreosAdministradores(): Observable<string[]> {
    return this.http
      .get<{ correos: string[] }>(
        `${this.apiUrl}/ayudantes/contactos-administradores`
      )
      .pipe(map((respuesta) => respuesta.correos));
  }

  obtenerPerfilPublico(idUsuario: number): Observable<PerfilPublicoAyudante> {
    return this.http
      .get<RespuestaPerfilPublicoAyudante>(
        `${this.apiUrl}/ayudantes/usuario/${idUsuario}/perfil`
      )
      .pipe(
        map((respuesta) => {
          if (!respuesta.esAyudante || !respuesta.perfil) {
            throw new Error(
              respuesta.mensaje || 'El usuario no tiene un perfil de ayudante.'
            );
          }

          return respuesta.perfil;
        })
      );
  }
}
