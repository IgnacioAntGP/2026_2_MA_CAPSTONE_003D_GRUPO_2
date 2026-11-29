
import { Injectable } from '@angular/core';
import { HttpBackend, HttpClient } from '@angular/common/http';
import { Capacitor } from '@capacitor/core';

import {
  Observable,
  of,
  map,
  catchError,
  timeout
} from 'rxjs';

import { LoginService } from './LoginService';

@Injectable({
  providedIn: 'root'
})
export class ConfiguracionConexionService {

  private readonly IP_KEY = 'entrepares_servidor_ip';
  private readonly PUERTO = 3000;

  private http: HttpClient;

  constructor(
    backend: HttpBackend,
    private loginService: LoginService
  ) {
    this.http = new HttpClient(backend);
  }


  esAndroid(): boolean {

    return Capacitor.getPlatform() === 'android';

  }


  validarIp(ip: string): boolean {

    const partes = ip.trim().split('.');

    if (partes.length !== 4) {
      return false;
    }

    const formatoValido = partes.every(
      parte =>
        /^(0|[1-9]\d{0,2})$/.test(parte) &&
        Number(parte) <= 255
    );

    if (!formatoValido) {
      return false;
    }

    const [a, b] = partes.map(Number);

    return (
      a === 10 ||
      (a === 172 && b >= 16 && b <= 31) ||
      (a === 192 && b === 168)
    );

  }


  obtenerIp(): string | null {

    const ip = localStorage.getItem(this.IP_KEY);

    return ip && this.validarIp(ip)
      ? ip
      : null;

  }


  guardarIp(ip: string): void {

    const ipNormalizada = ip.trim();

    if (!this.validarIp(ipNormalizada)) {
      throw new Error('La dirección IP no es válida.');
    }

    if (this.obtenerIp() !== ipNormalizada) {
      this.loginService.cerrarSesion();
    }

    localStorage.setItem(
      this.IP_KEY,
      ipNormalizada
    );

  }


  obtenerApiUrl(): string | null {

    const ip = this.obtenerIp();

    if (!ip) {
      return null;
    }

    return `http://${ip}:${this.PUERTO}/api`;

  }


  probarConexion(ip: string): Observable<boolean> {

    const ipNormalizada = ip.trim();

    if (!this.validarIp(ipNormalizada)) {
      return of(false);
    }

    const url =
      `http://${ipNormalizada}:${this.PUERTO}/`;

    return this.http.get(url, {
      responseType: 'text'
    }).pipe(

      timeout(5000),

      map(
        respuesta =>
          respuesta.trim() ===
          'Bienvenido a la API de EntrePares'
      ),

      catchError(() => of(false))

    );

  }

}
