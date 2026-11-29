
import { inject } from '@angular/core';

import {
  HttpInterceptorFn,
  HttpErrorResponse
} from '@angular/common/http';

import { throwError } from 'rxjs';

import { environment } from '../../../environments/environment';

import {
  ConfiguracionConexionService
} from '../services/ConfiguracionConexionService';

export const conexionInterceptor: HttpInterceptorFn = (
  req,
  next
) => {

  const configuracionConexion =
    inject(ConfiguracionConexionService);

  if (!configuracionConexion.esAndroid()) {

    return next(req);

  }

  const apiUrlOriginal =
    environment.apiUrl;

  const esSolicitudApi =
    req.url === apiUrlOriginal ||
    req.url.startsWith(`${apiUrlOriginal}/`);

  if (!esSolicitudApi) {

    return next(req);

  }

  const apiUrlConfigurada =
    configuracionConexion.obtenerApiUrl();

  if (!apiUrlConfigurada) {

    return throwError(() => new HttpErrorResponse({

      status: 0,

      statusText: 'Servidor no configurado',

      url: req.url,

      error: {
        error: 'Debes configurar la conexión con el servidor.'
      }

    }));

  }

  const ruta =
    req.url.substring(apiUrlOriginal.length);

  const requestConfigurada =
    req.clone({
      url: `${apiUrlConfigurada}${ruta}`
    });

  return next(requestConfigurada);

};
