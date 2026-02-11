# 🎰 LaFija - Sistema de Registro de Clientes (Arquitectura Microservicios)

Este proyecto es una solución integral de registro para la casa de apuestas **LaFija**, desarrollada bajo una arquitectura de microservicios contenerizados con Docker, cumpliendo con los estándares de escalabilidad y comunicación asíncrona.

## 🚀 Arquitectura del Sistema
El ecosistema se divide en 4 servicios independientes que interactúan entre sí:

* **Frontend (Angular):** Interfaz de usuario con validación de mayoría de edad y gestión de flujo de registro en dos pasos.
* **Microservicio de Seguridad (Hapi.js):** Encargado de la generación y validación de tokens de 8 dígitos. Registra los tokens en MySQL.
* **Microservicio de Clientes (Hapi.js):** Gestiona la lógica de negocio, validación de DNI/Email duplicados y almacenamiento de clientes.
* **Microservicio de Correos (Node.js):** Procesa el envío de correos de bienvenida de forma asíncrona.

## 🛠️ Tecnologías Utilizadas
* **Backend:** Node.js con Hapi.js
* **Frontend:** Angular 17+
* **Bases de Datos:** MySQL (Persistencia) y Redis (Feature Flags/Cache)
* **Mensajería:** RabbitMQ (Cola de eventos)
* **Contenedores:** Docker & Docker Compose

## 📦 Instalación y Despliegue

### 1. Clonar el repositorio
```bash
git clone [https://github.com/tu-usuario/tu-repositorio.git](https://github.com/tu-usuario/tu-repositorio.git)
cd tu-repositorio
