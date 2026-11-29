
import { bootstrapApplication } from '@angular/platform-browser';
import { RouteReuseStrategy, provideRouter, withComponentInputBinding, withPreloading, PreloadAllModules } from '@angular/router';
import { IonicRouteStrategy, provideIonicAngular } from '@ionic/angular';

import { routes } from './app/app.routes';
import { AppComponent } from './app/app.component';

// Si no funciona el WebAPI es porque falta el provideHTTPClient en el main.ts,
// pero no es necesario si se usa HttpClientModule en app.module.ts
import {
  provideHttpClient,
  withInterceptors
} from '@angular/common/http';

import { authInterceptor } from './app/core/interceptors/auth.interceptor';
import { conexionInterceptor } from './app/core/interceptors/conexion.interceptor';

bootstrapApplication(AppComponent, {
  providers: [
    { provide: RouteReuseStrategy, useClass: IonicRouteStrategy },
    provideIonicAngular({scrollAssist: false,scrollPadding: false}),
    provideRouter(routes, withPreloading(PreloadAllModules), withComponentInputBinding()),
    provideHttpClient(
      withInterceptors([
        conexionInterceptor,
        authInterceptor
      ])
    ),
  ],
});
