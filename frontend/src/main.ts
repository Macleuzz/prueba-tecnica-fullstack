import { bootstrapApplication } from '@angular/platform-browser';
import { appConfig } from './app/app.config';
import { AppComponent } from './app/app.component'; // <-- Antes decía 'App', cámbialo a 'AppComponent'

bootstrapApplication(AppComponent, appConfig)
  .catch((err) => console.error(err));