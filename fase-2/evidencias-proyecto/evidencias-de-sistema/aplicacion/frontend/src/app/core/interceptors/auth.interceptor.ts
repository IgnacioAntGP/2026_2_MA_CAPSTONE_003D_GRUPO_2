
import { inject } from '@angular/core';

import {
  HttpInterceptorFn
} from '@angular/common/http';

import { environment } from '../../../environments/environment';

import { LoginService } from '../services/LoginService';

import {
  ConfiguracionConexionService
} from '../services/ConfiguracionConexionService';

export const authInterceptor: HttpInterceptorFn = (
  req,
  next
) => {

  const loginService =
    inject(LoginService);

  const configuracionConexion =
    inject(ConfiguracionConexionService);

  const apiUrl =
    configuracionConexion.esAndroid()
      ? configuracionConexion.obtenerApiUrl()
      : environment.apiUrl;

  const esSolicitudApi =
    !!apiUrl &&
    (
      req.url === apiUrl ||
      req.url.startsWith(`${apiUrl}/`)
    );

  if (!esSolicitudApi) {

    return next(req);

  }

  const esLogin =
    req.url === `${apiUrl}/auth/login`;

  if (
    esLogin ||
    !loginService.estaAutenticado()
  ) {

    return next(req);

  }

  const token =
    loginService.obtenerToken();

  if (!token) {

    return next(req);

  }

  const requestConToken =
    req.clone({
      setHeaders: {
        Authorization: `Bearer ${token}`
      }
    });

  return next(requestConToken);

};
