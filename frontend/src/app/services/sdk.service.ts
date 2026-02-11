import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class SdkService {
  // URLs de tus microservicios (Puertos 3001 y 3002 según tu Docker)
  private apiSeguridad = 'http://localhost:3001/api/security';
  private apiClientes = 'http://localhost:3002/api/clients';

  constructor(private http: HttpClient) { }

  // LLAMADA AL MICROSERVICIO DE SEGURIDAD
  obtenerToken(): Observable<any> {
    return this.http.get(`${this.apiSeguridad}/token`);
  }

  // LLAMADA AL MICROSERVICIO DE CLIENTES (Paso 1: Disponibilidad)
  checkAvailability(dni: string, email: string): Observable<any> {
    return this.http.post(`${this.apiClientes}/check-availability`, { dni, email });
  }

  // LLAMADA AL MICROSERVICIO DE CLIENTES (Paso 2: Registro final)
  registrarUsuario(datos: any): Observable<any> {
    return this.http.post(`${this.apiClientes}/register`, datos);
  }
}