import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { SdkService } from './services/sdk.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './app.component.html',
  styleUrl: './app.component.css'
})
export class AppComponent implements OnInit {
  paso: number = 1;
  bonoSeleccionado: string = '';
  
  cliente: any = {
    token: '',
    documento_tipo: 'DNI',
    nro_documento: '',
    nombres: '',
    apellidos: '',
    email: '', // Añadido campo de email
    fecha_nacimiento: '',
    bono: '' 
  };
  
  mensaje: string = '';

  constructor(private sdk: SdkService) {}

  ngOnInit() {
    this.sdk.obtenerToken().subscribe({
      next: (res: any) => this.cliente.token = res.token,
      error: (err: any) => console.error('Error al pedir token', err)
    });
  }

  // PASO 1: Validamos DNI, Email y Edad antes de pasar al Paso 2
  irAlPaso2() {
    this.mensaje = ""; 

    // 1. Validaciones básicas de campos obligatorios
    if (!this.cliente.nro_documento || !this.cliente.fecha_nacimiento || !this.cliente.email) {
      this.mensaje = "Error: Por favor, completa el documento, email y fecha de nacimiento.";
      return;
    }

    // 2. Validación de Edad
    const fechaNac = new Date(this.cliente.fecha_nacimiento);
    const hoy = new Date();
    let edad = hoy.getFullYear() - fechaNac.getFullYear();
    if (hoy.getMonth() < fechaNac.getMonth() || (hoy.getMonth() === fechaNac.getMonth() && hoy.getDate() < fechaNac.getDate())) {
      edad--;
    }

    if (edad < 18) {
      this.mensaje = "Error: Debes ser mayor de edad para registrarte.";
      return;
    }

    // 3. CONSULTA AL BACKEND: Verificación de disponibilidad de DNI y Email
    this.mensaje = "Verificando datos..."; 
    
    // Llamamos al nuevo endpoint que verifica ambos
    this.sdk.checkAvailability(this.cliente.nro_documento, this.cliente.email).subscribe({
      next: (res: any) => {
        if (res.dniExists) {
          this.mensaje = "Error: Este número de documento ya está registrado.";
        } else if (res.emailExists) {
          this.mensaje = "Error: Este correo electrónico ya está registrado.";
        } else {
          // Si todo está disponible, pasamos al paso 2
          this.mensaje = "";
          this.paso = 2;
        }
      },
      error: (err) => {
        this.mensaje = "Error: No se pudo conectar con el servidor de validación.";
        console.error(err);
      }
    });
  }

  // PASO 2: Envío final con el bono seleccionado
  finalizarRegistro() {
    if (!this.bonoSeleccionado) {
      this.mensaje = "Error: Por favor, selecciona un bono de bienvenida.";
      return;
    }

    const datosFinales = { 
      ...this.cliente, 
      bono: this.bonoSeleccionado 
    };

    this.sdk.registrarUsuario(datosFinales).subscribe({
      next: (res: any) => {
        this.mensaje = "¡Registro exitoso! Ya puedes iniciar sesión.";
      },
      error: (err: any) => {
        // Captura errores de duplicados del servidor (seguridad redundante)
        this.mensaje = "Error: " + (err.error?.message || 'No se pudo completar el registro');
      }
    });
  }
}