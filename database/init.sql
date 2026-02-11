USE prueba_db;

-- Tabla para el Microservicio de Seguridad
CREATE TABLE IF NOT EXISTS tokens (
    id INT AUTO_INCREMENT PRIMARY KEY,
    token VARCHAR(8) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Tablas para el Microservicio de Clientes (CON COLUMNA EMAIL)
CREATE TABLE IF NOT EXISTS clientes (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nombres VARCHAR(100),
    apellidos VARCHAR(100),
    email VARCHAR(100), -- <-- Agregado para el envío real de RabbitMQ
    documento_tipo VARCHAR(20),
    documento_nro VARCHAR(20) UNIQUE,
    fecha_nacimiento DATE,
    bono VARCHAR(50) 
);

-- Tabla para el Microservicio de Correos
CREATE TABLE IF NOT EXISTS correos_enviados (
    id INT AUTO_INCREMENT PRIMARY KEY,
    destinatario VARCHAR(100),
    mensaje TEXT,
    fecha TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);