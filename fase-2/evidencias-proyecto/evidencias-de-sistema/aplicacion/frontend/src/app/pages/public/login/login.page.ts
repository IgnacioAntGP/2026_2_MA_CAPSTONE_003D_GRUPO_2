
import {
  ChangeDetectorRef,
  Component,
  OnInit
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';

import {
  IonContent,
  IonInput,
  IonButton
} from '@ionic/angular';

import { LoginService } from '../../../core/services/LoginService';

import {
  ConfiguracionConexionService
} from '../../../core/services/ConfiguracionConexionService';

@Component({
  selector: 'app-login',
  templateUrl: './login.page.html',
  styleUrls: ['./login.page.scss'],
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,

    IonContent,
    IonInput,
    IonButton
  ]
})
export class LoginPage implements OnInit {

  correo: string = '';
  password: string = '';

  cargando: boolean = false;
  errorLogin: string = '';

  // CONFIGURACIÓN DE CONEXIÓN

  esAndroid: boolean = false;

  mostrarConfiguracion: boolean = false;

  ipServidor: string = '';

  probandoConexion: boolean = false;

  mensajeConexion: string = '';
  errorConexion: string = '';

  private ipVerificada: string | null = null;


  constructor(
    private loginService: LoginService,
    private router: Router,
    private cdr: ChangeDetectorRef,
    private configuracionConexion: ConfiguracionConexionService
  ) {}


  ngOnInit() {

    this.esAndroid =
      this.configuracionConexion.esAndroid();

    if (this.esAndroid) {

      this.ipServidor =
        this.configuracionConexion.obtenerIp() ?? '';

      this.mostrarConfiguracion =
        !this.ipServidor;

    }

  }


  // CONFIGURACIÓN DE CONEXIÓN

  alternarConfiguracion(): void {

    if (
      !this.esAndroid ||
      this.cargando ||
      this.probandoConexion
    ) {
      return;
    }

    this.mostrarConfiguracion =
      !this.mostrarConfiguracion;

    this.ipServidor =
      this.configuracionConexion.obtenerIp() ?? '';

    this.limpiarPruebaConexion();

  }


  limpiarPruebaConexion(): void {

    this.ipVerificada = null;

    this.mensajeConexion = '';
    this.errorConexion = '';

  }


  get conexionVerificada(): boolean {

    return (
      this.ipVerificada !== null &&
      this.ipVerificada === this.ipServidor.trim()
    );

  }


  probarConexion(): void {

    if (
      !this.esAndroid ||
      this.probandoConexion ||
      this.cargando
    ) {
      return;
    }

    this.limpiarPruebaConexion();

    const ip = this.ipServidor.trim();

    if (!this.configuracionConexion.validarIp(ip)) {

      this.errorConexion =
        'Debes ingresar una dirección IP privada válida.';

      return;
    }

    this.probandoConexion = true;

    this.configuracionConexion
      .probarConexion(ip)
      .subscribe({

        next: (conexionExitosa) => {

          this.probandoConexion = false;

          if (conexionExitosa) {

            this.ipVerificada = ip;

            this.mensajeConexion =
              'Conexión exitosa con el servidor de EntrePares.';

          } else {

            this.errorConexion =
              'No fue posible conectar con el servidor. Verifica la IP y la conexión de red.';

          }

          this.cdr.detectChanges();

        }

      });

  }


  guardarConfiguracion(): void {

    if (
      !this.esAndroid ||
      this.probandoConexion ||
      this.cargando ||
      !this.conexionVerificada
    ) {
      return;
    }

    this.configuracionConexion.guardarIp(
      this.ipServidor
    );

    this.ipServidor =
      this.configuracionConexion.obtenerIp() ?? '';

    this.password = '';
    this.errorLogin = '';

    this.mostrarConfiguracion = false;

    this.limpiarPruebaConexion();

  }


  // INICIO DE SESIÓN

  ingresar() {

    if (this.cargando || this.probandoConexion) {
      return;
    }

    this.errorLogin = '';

    if (this.esAndroid) {

      if (!this.configuracionConexion.obtenerIp()) {

        this.errorLogin =
          'Debes configurar la conexión con el servidor.';

        this.mostrarConfiguracion = true;

        return;

      }

      if (this.mostrarConfiguracion) {

        this.errorLogin =
          'Debes finalizar la configuración de conexión.';

        return;

      }

    }

    if (
      !this.correo.trim() ||
      !this.password
    ) {

      this.errorLogin =
        'Debes ingresar correo y contraseña.';

      return;
    }

    this.cargando = true;

    this.loginService
      .login(
        this.correo,
        this.password
      )
      .subscribe({

        next: () => {

          this.cargando = false;

          this.correo = '';
          this.password = '';
          this.errorLogin = '';

          this.cdr.detectChanges();

          this.router.navigate([
            '/comunidad'
          ]);
        },

        error: (
          error: HttpErrorResponse
        ) => {

          this.cargando = false;

          this.errorLogin =
            error.error?.error ||
            'No fue posible iniciar sesión. Intenta nuevamente.';

          this.password = '';

          this.cdr.detectChanges();
        }

      });

  }

}
