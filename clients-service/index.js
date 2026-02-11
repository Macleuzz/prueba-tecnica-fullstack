const Hapi = require('@hapi/hapi');
const mysql = require('mysql2/promise');
const redis = require('redis');
const amqp = require('amqplib');
const axios = require('axios');

const init = async () => {
    // 1. Configuración del Servidor con CORS habilitado
    const server = Hapi.server({ 
        port: 3002, 
        host: '0.0.0.0',
        routes: {
            cors: {
                origin: ['*'], 
                additionalHeaders: ['cache-control', 'x-requested-with']
            }
        }
    });

    // 2. Conexión a Base de Datos (usa los nombres del .env)
    const db = await mysql.createConnection({
        host: process.env.DB_HOST || 'localhost', 
        user: process.env.DB_USER || 'root', 
        password: process.env.DB_PASS || 'root', 
        database: process.env.DB_NAME || 'prueba_db'
    });
    
    // 3. Conexión a Redis (Switch de correos)
    const redisClient = redis.createClient({ url: process.env.REDIS_URL || 'redis://localhost:6379' });
    await redisClient.connect();
    // Requisito: Registrar parámetro en REDIS al iniciar
    await redisClient.set('send_email', 'true'); 

    // 4. Conexión a RabbitMQ
    const amqpConn = await amqp.connect(process.env.RABBIT_URL || 'amqp://localhost');
    const channel = await amqpConn.createChannel();
    await channel.assertQueue('email_queue');

    // --- RUTA 1: VERIFICAR DISPONIBILIDAD (Sincronizada con Angular) ---
    server.route({
        method: 'POST',
        path: '/api/clients/check-availability',
        handler: async (request, h) => {
            // Recibimos 'dni' o 'nro_documento' según mande el SDK
            const { dni, email } = request.payload;
            const docNum = dni || request.payload.nro_documento;

            try {
                const [dniRows] = await db.execute('SELECT id FROM clientes WHERE documento_nro = ?', [docNum]);
                const [emailRows] = await db.execute('SELECT id FROM clientes WHERE email = ?', [email]);
                
                return { 
                    dniExists: dniRows.length > 0,
                    emailExists: emailRows.length > 0
                };
            } catch (e) {
                console.error("Error en validación:", e.message);
                return h.response({ message: 'Error en la base de datos' }).code(500);
            }
        }
    });

    // --- RUTA 2: REGISTRO FINAL ---
    server.route({
        method: 'POST',
        path: '/api/clients/register',
        handler: async (request, h) => {
            const payload = request.payload;
            
            try {
                // VALIDAR TOKEN con Servicio de Seguridad (Interno Docker)
                const secCheck = await axios.post('http://security-service:3001/api/security/validate', { 
                    token: payload.token 
                });
                
                if (!secCheck.data.isValid) {
                    return h.response({ message: 'Error: El token no es válido.' }).code(403);
                }

                // GUARDAR CLIENTE
                await db.execute(
                    'INSERT INTO clientes (nombres, apellidos, email, documento_tipo, documento_nro, fecha_nacimiento, bono) VALUES (?, ?, ?, ?, ?, ?, ?)',
                    [
                        payload.nombres, 
                        payload.apellidos, 
                        payload.email, 
                        payload.documento_tipo, 
                        payload.nro_documento, 
                        payload.fecha_nacimiento, 
                        payload.bono 
                    ]
                );

                // CONSULTAR REDIS Y ENVIAR A RABBITMQ
                const canSendEmail = await redisClient.get('send_email');
                if (canSendEmail === 'true') {
                    const msg = JSON.stringify({ 
                        email: payload.email,
                        nombre: payload.nombres,
                        bono: payload.bono 
                    });
                    channel.sendToQueue('email_queue', Buffer.from(msg));
                    console.log(`[RabbitMQ] Orden enviada para: ${payload.email}`);
                }

                return { status: 'success', bono: payload.bono };

            } catch (e) {
                console.error("Error en registro:", e.message);
                return h.response({ message: 'Error interno: ' + e.message }).code(500);
            }
        }
    });

    await server.start();
    console.log('Microservicio Clientes listo en: 3002');
};

process.on('unhandledRejection', (err) => { 
    console.log(err); 
    process.exit(1); 
});

init();